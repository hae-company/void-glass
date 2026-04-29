"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PARTICLE_COUNT } from "@/lib/constants";
import { noise3D, lerp as lerpNum, easeInOutCubic } from "@/lib/math";
import { scenes, getShapeTarget } from "@/lib/scenes";
import { useInteraction } from "../providers/InteractionProvider";

// Custom glass shader material
const glassVertexShader = `
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying float vInstancePhase;

  attribute float instancePhase;
  attribute float instanceScale;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vInstancePhase = instancePhase;

    vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(position * instanceScale, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const glassFragmentShader = `
  uniform float uTime;
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  uniform vec3 uColor3;
  uniform vec3 uColor4;

  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying float vInstancePhase;

  void main() {
    vec3 viewDir = normalize(vViewPosition);
    float fresnel = pow(1.0 - abs(dot(viewDir, vNormal)), 3.0);

    // Iridescence: thin-film interference based on view angle
    float angle = dot(viewDir, vNormal) * 0.5 + 0.5;
    float hueShift = angle + vInstancePhase + uTime * 0.1;

    // Blend between highlight colors based on hue
    float t = fract(hueShift) * 4.0;
    vec3 iriColor;
    if (t < 1.0) iriColor = mix(uColor1, uColor2, t);
    else if (t < 2.0) iriColor = mix(uColor2, uColor3, t - 1.0);
    else if (t < 3.0) iriColor = mix(uColor3, uColor4, t - 2.0);
    else iriColor = mix(uColor4, uColor1, t - 3.0);

    // Base glass color with fresnel rim glow
    vec3 baseColor = vec3(0.1, 0.1, 0.18);
    vec3 finalColor = mix(baseColor, iriColor, fresnel * 0.8 + 0.1);

    // Add bright rim
    finalColor += iriColor * fresnel * 0.6;

    float alpha = 0.15 + fresnel * 0.7;
    gl_FragColor = vec4(finalColor, alpha);
  }
`;

export default function GlassParticles() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const { activeModes, mousePosition, scrollProgress, audioData } = useInteraction();

  // Initialize particle data
  const { positions, velocities, phases, scales } = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const velocities = new Float32Array(PARTICLE_COUNT * 3);
    const phases = new Float32Array(PARTICLE_COUNT);
    const scales = new Float32Array(PARTICLE_COUNT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Distribute in a sphere
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = Math.pow(Math.random(), 0.33) * 12;

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      velocities[i * 3] = 0;
      velocities[i * 3 + 1] = 0;
      velocities[i * 3 + 2] = 0;

      phases[i] = Math.random();
      scales[i] = 0.02 + Math.random() * 0.06;
    }
    return { positions, velocities, phases, scales };
  }, []);

  // Instance attributes
  const phaseAttr = useMemo(() => new THREE.InstancedBufferAttribute(phases, 1), [phases]);
  const scaleAttr = useMemo(() => new THREE.InstancedBufferAttribute(scales, 1), [scales]);

  // Shader uniforms
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor1: { value: new THREE.Color("#667eea") },
      uColor2: { value: new THREE.Color("#764ba2") },
      uColor3: { value: new THREE.Color("#f093fb") },
      uColor4: { value: new THREE.Color("#4fd1c5") },
    }),
    []
  );

  const tempMatrix = useMemo(() => new THREE.Matrix4(), []);
  const tempVec = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const time = clock.getElapsedTime();
    uniforms.uTime.value = time;

    const noiseScale = 0.15;
    const noiseSpeed = 0.2;
    const damping = 0.97;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const ix = i * 3;
      const iy = ix + 1;
      const iz = ix + 2;

      // Auto mode: noise-based flow field
      if (activeModes.has("auto")) {
        const nx = noise3D(
          positions[ix] * noiseScale + time * noiseSpeed,
          positions[iy] * noiseScale,
          positions[iz] * noiseScale
        );
        const ny = noise3D(
          positions[ix] * noiseScale,
          positions[iy] * noiseScale + time * noiseSpeed,
          positions[iz] * noiseScale + 100
        );
        const nz = noise3D(
          positions[ix] * noiseScale + 200,
          positions[iy] * noiseScale,
          positions[iz] * noiseScale + time * noiseSpeed
        );

        velocities[ix] += nx * 0.003;
        velocities[iy] += ny * 0.003;
        velocities[iz] += nz * 0.003;
      }

      // Mouse mode: attract/repel
      if (activeModes.has("mouse")) {
        const dx = mousePosition.x - positions[ix];
        const dy = mousePosition.y - positions[iy];
        const dz = mousePosition.z - positions[iz];
        const distSq = dx * dx + dy * dy + dz * dz;
        const radius = 4;

        if (distSq < radius * radius && distSq > 0.01) {
          const dist = Math.sqrt(distSq);
          const force = 0.02 / (distSq + 0.5);
          velocities[ix] += (dx / dist) * force;
          velocities[iy] += (dy / dist) * force;
          velocities[iz] += (dz / dist) * force;
        }
      }

      // Scroll mode: morph toward target shape
      if (activeModes.has("scroll")) {
        const totalScenes = scenes.length - 1;
        const rawIndex = scrollProgress * totalScenes;
        const sceneIndex = Math.min(Math.floor(rawIndex), totalScenes - 1);
        const st = easeInOutCubic(rawIndex - sceneIndex);

        const fromScene = scenes[sceneIndex];
        const toScene = scenes[Math.min(sceneIndex + 1, totalScenes)];

        const fromTarget = getShapeTarget(i, PARTICLE_COUNT, fromScene.particleShape, fromScene.particleSpread, time);
        const toTarget = getShapeTarget(i, PARTICLE_COUNT, toScene.particleShape, toScene.particleSpread, time);

        const tx = lerpNum(fromTarget[0], toTarget[0], st);
        const ty = lerpNum(fromTarget[1], toTarget[1], st);
        const tz = lerpNum(fromTarget[2], toTarget[2], st);

        // Gently pull toward target
        velocities[ix] += (tx - positions[ix]) * 0.02;
        velocities[iy] += (ty - positions[iy]) * 0.02;
        velocities[iz] += (tz - positions[iz]) * 0.02;
      }

      // Audio mode: react to frequency data
      if (activeModes.has("audio")) {
        const freqData = audioData.current;
        const bin = Math.floor((i / PARTICLE_COUNT) * freqData.length);
        const amplitude = freqData[bin] / 255;

        // Bass: expand/contract (first 10 bins)
        const bassEnergy = freqData.length > 0
          ? Array.from(freqData.slice(0, 10)).reduce((a, b) => a + b, 0) / (10 * 255)
          : 0;

        // Push outward with bass
        const distFromCenter = Math.sqrt(positions[ix] ** 2 + positions[iy] ** 2 + positions[iz] ** 2);
        if (distFromCenter > 0.1) {
          const pushForce = bassEnergy * 0.02;
          velocities[ix] += (positions[ix] / distFromCenter) * pushForce;
          velocities[iy] += (positions[iy] / distFromCenter) * pushForce;
          velocities[iz] += (positions[iz] / distFromCenter) * pushForce;
        }

        // Treble: add turbulence
        const trebleEnergy = freqData.length > 50
          ? Array.from(freqData.slice(50)).reduce((a, b) => a + b, 0) / ((freqData.length - 50) * 255)
          : 0;
        velocities[ix] += (Math.random() - 0.5) * trebleEnergy * 0.01;
        velocities[iy] += (Math.random() - 0.5) * trebleEnergy * 0.01;
        velocities[iz] += (Math.random() - 0.5) * trebleEnergy * 0.01;
      }

      // Apply velocity with damping
      velocities[ix] *= damping;
      velocities[iy] *= damping;
      velocities[iz] *= damping;
      positions[ix] += velocities[ix];
      positions[iy] += velocities[iy];
      positions[iz] += velocities[iz];

      // Soft boundary: pull back toward center if too far
      const dist = Math.sqrt(
        positions[ix] ** 2 + positions[iy] ** 2 + positions[iz] ** 2
      );
      if (dist > 20) {
        const pull = (dist - 20) * 0.01;
        positions[ix] -= (positions[ix] / dist) * pull;
        positions[iy] -= (positions[iy] / dist) * pull;
        positions[iz] -= (positions[iz] / dist) * pull;
      }

      // Audio-reactive scale
      let audioScale = 1;
      if (activeModes.has("audio")) {
        const freqData = audioData.current;
        const bin = Math.floor((i / PARTICLE_COUNT) * freqData.length);
        audioScale = 1 + (freqData[bin] / 255) * 0.5;
      }

      // Update instance matrix
      const scale = scales[i] * (1 + Math.sin(time * 2 + phases[i] * 6.28) * 0.15) * audioScale;
      tempMatrix.makeTranslation(positions[ix], positions[iy], positions[iz]);
      tempMatrix.scale(tempVec.set(scale, scale, scale));
      meshRef.current.setMatrixAt(i, tempMatrix);
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, PARTICLE_COUNT]} frustumCulled={false}>
      <sphereGeometry args={[1, 12, 12]}>
        <instancedBufferAttribute attach="attributes-instancePhase" args={[phaseAttr.array, 1]} />
        <instancedBufferAttribute attach="attributes-instanceScale" args={[scaleAttr.array, 1]} />
      </sphereGeometry>
      <shaderMaterial
        vertexShader={glassVertexShader}
        fragmentShader={glassFragmentShader}
        uniforms={uniforms}
        transparent
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </instancedMesh>
  );
}

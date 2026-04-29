"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useInteraction } from "../providers/InteractionProvider";

interface OrbConfig {
  position: [number, number, number];
  scale: number;
  speed: number;
  phase: number;
}

export default function FloatingOrbs() {
  const { activeModes, webcamTexture } = useInteraction();
  const isWebcam = activeModes.has("webcam") && webcamTexture !== null;

  const orbs = useMemo<OrbConfig[]>(
    () => [
      { position: [3, 1.5, 8], scale: 0.7, speed: 0.4, phase: 0 },
      { position: [-3.5, -1, 10], scale: 0.55, speed: 0.3, phase: 1.5 },
      { position: [0.5, -2.5, 6], scale: 0.5, speed: 0.5, phase: 3.0 },
      { position: [-1.5, 2.5, 7], scale: 0.65, speed: 0.35, phase: 4.5 },
      { position: [4.5, 0, 9], scale: 0.45, speed: 0.45, phase: 2.0 },
    ],
    []
  );

  return (
    <>
      {orbs.map((orb, i) => (
        <Orb key={i} config={orb} webcamActive={isWebcam} webcamTexture={webcamTexture} />
      ))}
    </>
  );
}

function Orb({
  config,
  webcamActive,
  webcamTexture,
}: {
  config: OrbConfig;
  webcamActive: boolean;
  webcamTexture: THREE.VideoTexture | null;
}) {
  const ref = useRef<THREE.Group>(null);
  const { position, scale, speed, phase } = config;

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() * speed + phase;
    ref.current.position.x = position[0] + Math.sin(t) * 1.5;
    ref.current.position.y = position[1] + Math.cos(t * 0.7) * 1.2;
    ref.current.position.z = position[2] + Math.sin(t * 0.5) * 1.0;
    ref.current.rotation.x = t * 0.15;
    ref.current.rotation.y = t * 0.25;
  });

  return (
    <group ref={ref} scale={scale}>
      {/* Webcam feed inside the orb */}
      {webcamActive && webcamTexture && (
        <mesh scale={0.7}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshBasicMaterial map={webcamTexture} toneMapped={false} />
        </mesh>
      )}

      {/* Glass shell */}
      <mesh>
        <sphereGeometry args={[1, 64, 64]} />
        <meshPhysicalMaterial
          transmission={0.95}
          thickness={0.5}
          roughness={0.05}
          ior={1.5}
          color={webcamActive ? "#ddeeff" : "#667eea"}
          metalness={0.0}
          envMapIntensity={1.5}
          transparent
          opacity={1}
        />
      </mesh>
    </group>
  );
}

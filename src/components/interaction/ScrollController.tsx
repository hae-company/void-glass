"use client";

import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useInteraction } from "../providers/InteractionProvider";
import { scenes } from "@/lib/scenes";
import { lerp, easeInOutCubic } from "@/lib/math";

export default function ScrollController() {
  const { scrollProgress, activeModes } = useInteraction();
  const { camera } = useThree();

  useFrame(() => {
    if (!activeModes.has("scroll")) return;

    const totalScenes = scenes.length - 1;
    const rawIndex = scrollProgress * totalScenes;
    const sceneIndex = Math.min(Math.floor(rawIndex), totalScenes - 1);
    const t = easeInOutCubic(rawIndex - sceneIndex);

    const from = scenes[sceneIndex];
    const to = scenes[Math.min(sceneIndex + 1, totalScenes)];

    // Interpolate camera position
    camera.position.x = lerp(from.cameraPosition[0], to.cameraPosition[0], t);
    camera.position.y = lerp(from.cameraPosition[1], to.cameraPosition[1], t);
    camera.position.z = lerp(from.cameraPosition[2], to.cameraPosition[2], t);

    // Interpolate look-at
    const lookAt = new THREE.Vector3(
      lerp(from.cameraLookAt[0], to.cameraLookAt[0], t),
      lerp(from.cameraLookAt[1], to.cameraLookAt[1], t),
      lerp(from.cameraLookAt[2], to.cameraLookAt[2], t)
    );
    camera.lookAt(lookAt);
  });

  return null;
}

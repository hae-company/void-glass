"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { useInteraction } from "../providers/InteractionProvider";

export default function MouseTracker() {
  const { setMousePosition, activeModes } = useInteraction();
  const { camera } = useThree();
  const plane = useRef(new THREE.Plane(new THREE.Vector3(0, 0, 1), 0));
  const raycaster = useRef(new THREE.Raycaster());
  const mouse = useRef(new THREE.Vector2());
  const intersection = useRef(new THREE.Vector3());

  useFrame(({ pointer }) => {
    if (!activeModes.has("mouse")) return;

    mouse.current.set(pointer.x, pointer.y);
    raycaster.current.setFromCamera(mouse.current, camera);
    raycaster.current.ray.intersectPlane(plane.current, intersection.current);

    if (intersection.current) {
      setMousePosition({
        x: intersection.current.x,
        y: intersection.current.y,
        z: intersection.current.z,
      });
    }
  });

  return null;
}

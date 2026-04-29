"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { PointLight } from "three";

export default function Lights() {
  const light1 = useRef<PointLight>(null);
  const light2 = useRef<PointLight>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 0.3;
    if (light1.current) {
      light1.current.position.x = Math.sin(t) * 8;
      light1.current.position.y = Math.cos(t * 0.7) * 5;
      light1.current.position.z = Math.cos(t) * 8;
    }
    if (light2.current) {
      light2.current.position.x = Math.cos(t * 0.5) * 10;
      light2.current.position.y = Math.sin(t * 0.8) * 6;
      light2.current.position.z = Math.sin(t * 0.6) * 10;
    }
  });

  return (
    <>
      <ambientLight intensity={0.15} color="#a5b4fc" />
      <pointLight ref={light1} intensity={2} color="#fff5e6" distance={30} decay={2} />
      <pointLight ref={light2} intensity={1.5} color="#a5b4fc" distance={25} decay={2} />
    </>
  );
}

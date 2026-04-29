"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import { Environment } from "@react-three/drei";
import GlassParticles from "./GlassParticles";
import FloatingOrbs from "./FloatingOrbs";
import Lights from "./Lights";
import PostProcessing from "./PostProcessing";

import { InteractionProvider } from "../providers/InteractionProvider";
import MouseTracker from "../interaction/MouseTracker";
import ScrollController from "../interaction/ScrollController";
import { useScrollProgress } from "@/hooks/useScrollProgress";
import { useWebcam } from "@/hooks/useWebcam";
import ModeSelector from "../ui/ModeSelector";
import AudioControls from "../ui/AudioControls";
import LoadingScreen from "../ui/LoadingScreen";
import Footer from "../ui/Footer";

function ScrollListener() {
  useScrollProgress();
  return null;
}

function WebcamListener() {
  useWebcam();
  return null;
}

export default function VoidScene() {
  return (
    <InteractionProvider>
      <LoadingScreen />
      <ScrollListener />
      <WebcamListener />
      <ModeSelector />
      <AudioControls />
      <Footer />
      <div className="fixed inset-0 z-0">
        <Canvas
          camera={{ position: [0, 0, 15], fov: 50, near: 0.1, far: 100 }}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: "high-performance",
            toneMapping: 4, // ACESFilmicToneMapping
            toneMappingExposure: 1.2,
          }}
          dpr={[1, 1.5]}
          style={{ background: "#030308" }}
        >
          <color attach="background" args={["#030308"]} />
          <fog attach="fog" args={["#030308", 25, 50]} />

          <Suspense fallback={null}>
            <Environment preset="night" />
            <Lights />
            <GlassParticles />
            <FloatingOrbs />
            <PostProcessing />
            <MouseTracker />
            <ScrollController />
          </Suspense>
        </Canvas>
      </div>
    </InteractionProvider>
  );
}

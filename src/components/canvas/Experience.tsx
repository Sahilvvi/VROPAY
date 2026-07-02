"use client";

import { Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { useApp } from "@/lib/store";

import CameraRig from "./CameraRig";
import Atmosphere from "./Atmosphere";
import Starfield from "./Starfield";
import Guardian from "./Guardian";
import SceneSection from "./SceneSection";
import CosmosScene from "./scenes/CosmosScene";
import ScienceScene from "./scenes/ScienceScene";
import CommunityScene from "./scenes/CommunityScene";
import HealingScene from "./scenes/HealingScene";
import LearningScene from "./scenes/LearningScene";
import MarketplaceScene from "./scenes/MarketplaceScene";
import RetreatScene from "./scenes/RetreatScene";
import FinaleScene from "./scenes/FinaleScene";

const SCENES = [
  CosmosScene,
  ScienceScene,
  CommunityScene,
  HealingScene,
  LearningScene,
  MarketplaceScene,
  RetreatScene,
  FinaleScene,
];

/**
 * The cinematic engine: one continuous WebGL world, one flying camera,
 * eight chapters, a guardian of light — and a scroll bar for a dolly track.
 */
export default function Experience() {
  const setReady = useApp((s) => s.setReady);
  const setPointer = useApp((s) => s.setPointer);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [setPointer]);

  return (
    <div className="fixed inset-0" aria-hidden="true">
      <Canvas
        gl={{ antialias: false, powerPreference: "high-performance", alpha: false }}
        dpr={[1, 1.6]}
        camera={{ fov: 50, near: 0.1, far: 220, position: [0, 0.5, 9] }}
        onCreated={() => setReady(true)}
      >
        <Suspense fallback={null}>
          <CameraRig />
          <Atmosphere />
          <Starfield />
          <Guardian />

          {SCENES.map((Scene, i) => (
            <SceneSection key={i} index={i}>
              <Scene />
            </SceneSection>
          ))}

          <EffectComposer multisampling={0}>
            <Bloom intensity={1.15} luminanceThreshold={0.14} luminanceSmoothing={0.5} mipmapBlur radius={0.8} />
            <Vignette eskil={false} offset={0.16} darkness={0.82} />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </div>
  );
}

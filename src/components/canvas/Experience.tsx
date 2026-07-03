"use client";

import { Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { useApp } from "@/lib/store";

import CameraRig from "./CameraRig";
import Atmosphere from "./Atmosphere";
import SkyDome from "./SkyDome";
import PathOfLight from "./PathOfLight";
import Aurora from "./Aurora";
import CursorGlow from "./CursorGlow";
import Starfield from "./Starfield";
import Guardian from "./Guardian";
import SceneSection from "./SceneSection";
import CosmosScene from "./scenes/CosmosScene";
import ForestScene from "./scenes/ForestScene";
import GalaxyScene from "./scenes/GalaxyScene";
import TempleScene from "./scenes/TempleScene";
import HealingScene from "./scenes/HealingScene";
import LibraryScene from "./scenes/LibraryScene";
import MarketplaceScene from "./scenes/MarketplaceScene";
import CafeScene from "./scenes/CafeScene";
import RetreatScene from "./scenes/RetreatScene";

/** Prologue + the eight worlds of PRD sections A–H */
const SCENES = [
  CosmosScene,
  ForestScene,
  GalaxyScene,
  TempleScene,
  HealingScene,
  LibraryScene,
  MarketplaceScene,
  CafeScene,
  RetreatScene,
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
          <SkyDome />
          <Aurora />
          <PathOfLight />
          <Starfield />
          <Guardian />
          <CursorGlow />

          {SCENES.map((Scene, i) => (
            <SceneSection key={i} index={i}>
              <Scene />
            </SceneSection>
          ))}

          <EffectComposer multisampling={0}>
            <Bloom intensity={0.9} luminanceThreshold={0.55} luminanceSmoothing={0.4} mipmapBlur radius={0.75} />
            <Vignette eskil={false} offset={0.14} darkness={0.62} />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </div>
  );
}

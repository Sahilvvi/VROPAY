"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { CHAPTERS, CHAPTER_COUNT } from "@/lib/chapters";
import { useApp } from "@/lib/store";

const _bg = new THREE.Color();
const _fog = new THREE.Color();
const _a = new THREE.Color();
const _b = new THREE.Color();

/**
 * Living atmosphere: background and fog colors flow continuously
 * from one chapter's palette into the next as the camera travels.
 */
export default function Atmosphere() {
  const scene = useThree((s) => s.scene);

  const palettes = useMemo(
    () =>
      CHAPTERS.map((c) => ({
        bg: new THREE.Color(c.palette.bg),
        fog: new THREE.Color(c.palette.fog),
      })),
    []
  );

  useEffect(() => {
    scene.background = new THREE.Color(CHAPTERS[0].palette.bg);
    scene.fog = new THREE.Fog(CHAPTERS[0].palette.fog, 10, 70);
    return () => {
      scene.background = null;
      scene.fog = null;
    };
  }, [scene]);

  useFrame(() => {
    const smooth = useApp.getState().smooth;
    const f = THREE.MathUtils.clamp(smooth * CHAPTER_COUNT - 0.5, 0, CHAPTER_COUNT - 1);
    const i = Math.min(CHAPTER_COUNT - 2, Math.floor(f));
    const frac = THREE.MathUtils.smoothstep(f - i, 0, 1);

    _bg.copy(_a.copy(palettes[i].bg)).lerp(_b.copy(palettes[i + 1].bg), frac);
    _fog.copy(_a.copy(palettes[i].fog)).lerp(_b.copy(palettes[i + 1].fog), frac);

    if (scene.background instanceof THREE.Color) scene.background.copy(_bg);
    if (scene.fog) scene.fog.color.copy(_fog);
  });

  return (
    <>
      <ambientLight intensity={0.35} />
      <hemisphereLight args={["#4a4a7a", "#0a0a14", 0.5]} />
    </>
  );
}

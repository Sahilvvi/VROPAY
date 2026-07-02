"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { CHAPTERS, CHAPTER_COUNT } from "@/lib/chapters";
import { useApp } from "@/lib/store";

const _fog = new THREE.Color();
const _a = new THREE.Color();
const _b = new THREE.Color();

/**
 * Living atmosphere: luminous fog that flows from one chapter's
 * palette into the next. The gradient sky itself lives in SkyDome —
 * here we keep the air colored and the world softly lit.
 */
export default function Atmosphere() {
  const scene = useThree((s) => s.scene);

  const fogs = useMemo(() => CHAPTERS.map((c) => new THREE.Color(c.palette.fog)), []);

  useEffect(() => {
    scene.background = null;
    scene.fog = new THREE.Fog(CHAPTERS[0].palette.fog, 16, 115);
    return () => {
      scene.fog = null;
    };
  }, [scene]);

  useFrame(() => {
    const smooth = useApp.getState().smooth;
    const f = THREE.MathUtils.clamp(smooth * CHAPTER_COUNT - 0.5, 0, CHAPTER_COUNT - 1);
    const i = Math.min(CHAPTER_COUNT - 2, Math.floor(f));
    const frac = THREE.MathUtils.smoothstep(f - i, 0, 1);

    _fog.copy(_a.copy(fogs[i])).lerp(_b.copy(fogs[i + 1]), frac);
    if (scene.fog) scene.fog.color.copy(_fog);
  });

  return (
    <>
      <ambientLight intensity={0.65} />
      <hemisphereLight args={["#9db4ff", "#3a2a55", 0.75]} />
    </>
  );
}

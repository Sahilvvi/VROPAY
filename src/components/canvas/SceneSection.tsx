"use client";

import { useRef, type ReactNode } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { chapterCenter, CHAPTER_COUNT, CHAPTERS } from "@/lib/chapters";
import { useApp } from "@/lib/store";

interface Props {
  index: number;
  children: ReactNode;
  /** chapters of distance ahead at which the world reveals */
  ahead?: number;
  /** chapters of distance behind at which the world is culled */
  behind?: number;
}

/**
 * Places a chapter's world at its anchor and hides it once the camera
 * is far enough away. The window is directional: a world reveals just
 * before the traveller crosses into it (fog swallows the entrance) and
 * lingers behind them a while — so the journey feels continuous but a
 * held establishing shot is never photobombed by the next world.
 */
export default function SceneSection({ index, children, ahead = 1.05, behind = 1.55 }: Props) {
  const group = useRef<THREE.Group>(null);
  const anchor = CHAPTERS[index].anchor;

  useFrame(() => {
    if (!group.current) return;
    const smooth = useApp.getState().smooth;
    const rel = (chapterCenter(index) - smooth) * CHAPTER_COUNT;
    group.current.visible = rel < ahead && rel > -behind;
  });

  return (
    <group ref={group} position={anchor}>
      {children}
    </group>
  );
}

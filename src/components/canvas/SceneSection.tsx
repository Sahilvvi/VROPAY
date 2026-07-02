"use client";

import { useRef, type ReactNode } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { chapterCenter, CHAPTER_COUNT, CHAPTERS } from "@/lib/chapters";
import { useApp } from "@/lib/store";

interface Props {
  index: number;
  children: ReactNode;
  /** chapters of distance at which the scene is culled */
  cullRange?: number;
}

/**
 * Places a chapter's world at its anchor and hides it once the camera
 * is far enough away — a scroll-driven culling system so only the
 * neighbourhood of the current chapter is ever rendered.
 */
export default function SceneSection({ index, children, cullRange = 2.4 }: Props) {
  const group = useRef<THREE.Group>(null);
  const anchor = CHAPTERS[index].anchor;

  useFrame(() => {
    if (!group.current) return;
    const smooth = useApp.getState().smooth;
    const d = Math.abs(smooth - chapterCenter(index)) * CHAPTER_COUNT;
    group.current.visible = d < cullRange;
  });

  return (
    <group ref={group} position={anchor}>
      {children}
    </group>
  );
}

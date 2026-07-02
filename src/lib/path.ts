import * as THREE from "three";
import { CHAPTERS, CHAPTER_COUNT } from "./chapters";

/** The flight path of the camera through the eight worlds. */
export const cameraCurve = new THREE.CatmullRomCurve3(
  CHAPTERS.map((c) => new THREE.Vector3(...c.camera)),
  false,
  "centripetal",
  0.5
);

/** The path of the camera's gaze — the heart of each scene. */
export const lookCurve = new THREE.CatmullRomCurve3(
  CHAPTERS.map((c) => new THREE.Vector3(...c.anchor)),
  false,
  "centripetal",
  0.5
);

/**
 * Map scroll progress (0..1) to a curve parameter so the camera
 * arrives at viewpoint i exactly at the center of chapter i.
 * The camera dwells at the first and last viewpoints for half a
 * chapter each — a held establishing shot and a held finale.
 */
export function progressToParam(p: number) {
  const u = (p * CHAPTER_COUNT - 0.5) / (CHAPTER_COUNT - 1);
  return THREE.MathUtils.clamp(u, 0, 1);
}

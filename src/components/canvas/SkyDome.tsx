"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { CHAPTERS, CHAPTER_COUNT } from "@/lib/chapters";
import { useApp } from "@/lib/store";

const VERT = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
  }
`;

const FRAG = /* glsl */ `
  uniform vec3 uTop;
  uniform vec3 uMid;
  uniform vec3 uBottom;
  uniform float uTime;
  varying vec3 vDir;

  void main() {
    float y = vDir.y;
    // horizon band breathes very slowly, like living light
    float breathe = sin(uTime * 0.07 + vDir.x * 2.0) * 0.03;
    vec3 col = mix(uBottom, uMid, smoothstep(-0.55, 0.02 + breathe, y));
    col = mix(col, uTop, smoothstep(0.03 + breathe, 0.65, y));
    // faint iridescent shimmer so the sky is never a flat gradient
    col += 0.02 * vec3(
      sin(vDir.x * 4.0 + uTime * 0.05),
      sin(vDir.y * 5.0 - uTime * 0.04),
      sin(vDir.z * 4.0 + uTime * 0.06)
    );
    gl_FragColor = vec4(col, 1.0);
  }
`;

const _a = new THREE.Color();
const _b = new THREE.Color();

/**
 * A living gradient sky that travels with the camera. Zenith, horizon
 * and nadir colors flow continuously from one chapter's palette into
 * the next — the journey is never black.
 */
export default function SkyDome() {
  const mesh = useRef<THREE.Mesh>(null);

  const palettes = useMemo(
    () =>
      CHAPTERS.map((c) => ({
        top: new THREE.Color(c.palette.sky.top),
        mid: new THREE.Color(c.palette.sky.mid),
        bottom: new THREE.Color(c.palette.sky.bottom),
      })),
    []
  );

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        uniforms: {
          uTop: { value: palettes[0].top.clone() },
          uMid: { value: palettes[0].mid.clone() },
          uBottom: { value: palettes[0].bottom.clone() },
          uTime: { value: 0 },
        },
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
      }),
    [palettes]
  );

  useFrame(({ camera, clock }) => {
    if (!mesh.current) return;
    mesh.current.position.copy(camera.position);
    material.uniforms.uTime.value = clock.elapsedTime;

    const smooth = useApp.getState().smooth;
    const f = THREE.MathUtils.clamp(smooth * CHAPTER_COUNT - 0.5, 0, CHAPTER_COUNT - 1);
    const i = Math.min(CHAPTER_COUNT - 2, Math.floor(f));
    const frac = THREE.MathUtils.smoothstep(f - i, 0, 1);

    (material.uniforms.uTop.value as THREE.Color)
      .copy(_a.copy(palettes[i].top))
      .lerp(_b.copy(palettes[i + 1].top), frac);
    (material.uniforms.uMid.value as THREE.Color)
      .copy(_a.copy(palettes[i].mid))
      .lerp(_b.copy(palettes[i + 1].mid), frac);
    (material.uniforms.uBottom.value as THREE.Color)
      .copy(_a.copy(palettes[i].bottom))
      .lerp(_b.copy(palettes[i + 1].bottom), frac);
  });

  return (
    <mesh ref={mesh} material={material} renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[170, 32, 24]} />
    </mesh>
  );
}

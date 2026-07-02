"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { getGlowTexture } from "@/lib/textures";

const VERT = /* glsl */ `
  attribute float aSeed;
  attribute float aSize;
  attribute float aRadius;
  uniform float uTime;
  varying float vFade;

  void main() {
    // slow galactic swirl — inner dust orbits faster
    float angle = uTime * 0.05 * (2.2 - aRadius * 0.12) + aSeed * 6.2831;
    vec3 p = position;
    float c = cos(angle);
    float s = sin(angle);
    p = vec3(p.x * c - p.z * s, p.y, p.x * s + p.z * c);
    p.y += sin(uTime * 0.4 + aSeed * 20.0) * 0.25;
    vFade = 0.5 + 0.5 * sin(uTime * 1.2 + aSeed * 80.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = aSize * (95.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const FRAG = /* glsl */ `
  uniform vec3 uInner;
  uniform vec3 uOuter;
  varying float vFade;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float alpha = smoothstep(0.5, 0.05, d);
    gl_FragColor = vec4(mix(uInner, uOuter, vFade), alpha * (0.3 + vFade * 0.6));
  }
`;

/**
 * Chapter I — Birth of Consciousness.
 * A slowly-turning nebula of golden dust around a single
 * first spark of awareness.
 */
export default function CosmosScene() {
  const spark = useRef<THREE.Sprite>(null);

  const { geometry, material } = useMemo(() => {
    const count = 3200;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const sizes = new Float32Array(count);
    const radii = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const r = 1.5 + Math.pow(Math.random(), 0.55) * 9;
      const a = Math.random() * Math.PI * 2;
      const arm = Math.sin(a * 2 + r * 0.45) * 0.9;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = (Math.random() - 0.5) * (1.2 + r * 0.14) + arm * 0.3;
      pos[i * 3 + 2] = Math.sin(a) * r;
      seeds[i] = Math.random();
      sizes[i] = 0.5 + Math.random() * 1.2;
      radii[i] = r;
    }
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aRadius", new THREE.BufferAttribute(radii, 1));
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: {
        uTime: { value: 0 },
        uInner: { value: new THREE.Color("#ffd27a") },
        uOuter: { value: new THREE.Color("#b98cff") },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geometry: geo, material: mat };
  }, []);

  const glowMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: getGlowTexture(),
        color: "#ffe2a8",
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    material.uniforms.uTime.value = t;
    if (spark.current) {
      spark.current.scale.setScalar(4.5 + Math.sin(t * 0.9) * 0.8);
    }
  });

  return (
    <group rotation={[0.35, 0, 0.1]}>
      <points geometry={geometry} material={material} frustumCulled={false} />
      <sprite ref={spark} material={glowMat} />
      <pointLight color="#ffd9a0" intensity={20} distance={40} decay={2} />
    </group>
  );
}

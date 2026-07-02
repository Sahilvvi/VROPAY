"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

const VERT = /* glsl */ `
  attribute float aSeed;
  attribute float aSize;
  uniform float uTime;
  uniform vec3 uArea;
  uniform float uSpeed;
  uniform float uRise;
  varying float vPulse;

  void main() {
    vec3 p = position;
    float t = uTime * uSpeed;
    p.x += sin(t * 0.7 + aSeed * 62.8) * 0.6;
    p.y += sin(t * 0.9 + aSeed * 31.4) * 0.4;
    p.z += cos(t * 0.6 + aSeed * 47.1) * 0.6;
    // optional upward drift (lanterns, embers) with wraparound
    p.y += (mod(t * uRise + aSeed * uArea.y, uArea.y) - uArea.y * 0.5) * step(0.001, uRise);
    vPulse = 0.5 + 0.5 * sin(t * 2.4 + aSeed * 94.2);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = aSize * (0.6 + vPulse * 0.7) * (120.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const FRAG = /* glsl */ `
  uniform vec3 uColor;
  varying float vPulse;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float alpha = smoothstep(0.5, 0.05, d);
    gl_FragColor = vec4(uColor, alpha * (0.25 + vPulse * 0.75));
  }
`;

interface Props {
  count?: number;
  color?: string;
  /** bounding volume of the swarm */
  area?: [number, number, number];
  size?: number;
  speed?: number;
  /** upward drift speed — 0 for hovering fireflies, >0 for rising lanterns */
  rise?: number;
  position?: [number, number, number];
}

/** Drifting glow motes — fireflies, embers or rising lanterns. */
export default function Fireflies({
  count = 120,
  color = "#aef2c3",
  area = [14, 8, 14],
  size = 1.6,
  speed = 1,
  rise = 0,
  position = [0, 0, 0],
}: Props) {
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const sizes = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * area[0];
      pos[i * 3 + 1] = (Math.random() - 0.5) * area[1];
      pos[i * 3 + 2] = (Math.random() - 0.5) * area[2];
      seeds[i] = Math.random();
      sizes[i] = size * (0.5 + Math.random());
    }
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    return geo;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, size]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color(color) },
          uArea: { value: new THREE.Vector3(...area) },
          uSpeed: { value: speed },
          uRise: { value: rise },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useFrame(({ clock }) => {
    material.uniforms.uTime.value = clock.elapsedTime;
  });

  return <points geometry={geometry} material={material} position={position} frustumCulled={false} />;
}

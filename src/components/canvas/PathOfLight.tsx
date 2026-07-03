"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { lookCurve } from "@/lib/path";
import { CHAPTERS, CHAPTER_COUNT } from "@/lib/chapters";

/**
 * The river of light — one continuous thread of energy flowing through
 * all eight worlds, colored by each chapter it passes. It is the visual
 * proof that community, healing, learning, livelihood and retreat are
 * a single journey, not separate features.
 */

const TUBE_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vColor;
  varying float vDepth;
  attribute vec3 color;
  void main() {
    vUv = uv;
    vColor = color;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const TUBE_FRAG = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vColor;
  varying float vDepth;
  void main() {
    // pulses of light travelling along the thread
    float flow = fract(vUv.x * 40.0 - uTime * 0.35);
    float band = smoothstep(0.0, 0.5, flow) * smoothstep(1.0, 0.5, flow);
    // the thread dissolves as it nears the eye — never a wall of light
    float near = smoothstep(1.5, 9.0, vDepth);
    float alpha = (0.08 + band * 0.42) * near;
    gl_FragColor = vec4(vColor * (0.8 + band), alpha);
  }
`;

const DUST_VERT = /* glsl */ `
  attribute float aSeed;
  attribute vec3 aColor;
  uniform float uTime;
  varying vec3 vColor;
  varying float vPulse;
  void main() {
    vec3 p = position;
    p.x += sin(uTime * 0.6 + aSeed * 62.8) * 0.5;
    p.y += sin(uTime * 0.8 + aSeed * 31.4) * 0.4;
    p.z += cos(uTime * 0.5 + aSeed * 47.1) * 0.5;
    vPulse = 0.5 + 0.5 * sin(uTime * 2.0 + aSeed * 94.0);
    vColor = aColor;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vPulse *= smoothstep(1.5, 7.0, -mv.z);
    gl_PointSize = (0.9 + aSeed * 1.5) * (120.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const DUST_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vPulse;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float alpha = smoothstep(0.5, 0.06, d);
    gl_FragColor = vec4(vColor, alpha * (0.2 + vPulse * 0.6));
  }
`;

/** accent color of the journey at curve parameter t (0..1) */
function accentAt(t: number, accents: THREE.Color[], out: THREE.Color) {
  const f = THREE.MathUtils.clamp(t * (CHAPTER_COUNT - 1), 0, CHAPTER_COUNT - 1.001);
  const i = Math.floor(f);
  return out.copy(accents[i]).lerp(accents[Math.min(i + 1, CHAPTER_COUNT - 1)], f - i);
}

export default function PathOfLight() {
  const accents = useMemo(() => CHAPTERS.map((c) => new THREE.Color(c.palette.accent)), []);

  const tube = useMemo(() => {
    const geo = new THREE.TubeGeometry(lookCurve, 420, 0.055, 6, false);
    const count = geo.attributes.position.count;
    const colors = new Float32Array(count * 3);
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      accentAt(uv.getX(i), accents, c);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [accents]);

  const tubeMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: TUBE_VERT,
        fragmentShader: TUBE_FRAG,
        uniforms: { uTime: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  const dust = useMemo(() => {
    const count = 1600;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const p = new THREE.Vector3();
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const t = Math.random();
      lookCurve.getPoint(t, p);
      const r = 0.3 + Math.pow(Math.random(), 2) * 2.2;
      const a = Math.random() * Math.PI * 2;
      pos[i * 3] = p.x + Math.cos(a) * r;
      pos[i * 3 + 1] = p.y + (Math.random() - 0.5) * r * 1.4;
      pos[i * 3 + 2] = p.z + Math.sin(a) * r;
      seeds[i] = Math.random();
      accentAt(t, accents, c);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [accents]);

  const dustMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: DUST_VERT,
        fragmentShader: DUST_FRAG,
        uniforms: { uTime: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useFrame(({ clock }) => {
    tubeMat.uniforms.uTime.value = clock.elapsedTime;
    dustMat.uniforms.uTime.value = clock.elapsedTime;
  });

  return (
    <group>
      <mesh geometry={tube} material={tubeMat} frustumCulled={false} />
      <points geometry={dust} material={dustMat} frustumCulled={false} />
    </group>
  );
}

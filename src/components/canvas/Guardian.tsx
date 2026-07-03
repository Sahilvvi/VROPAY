"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useApp } from "@/lib/store";
import { lookCurve, progressToParam } from "@/lib/path";
import { CHAPTERS, chapterLocal } from "@/lib/chapters";
import { getGlowTexture } from "@/lib/textures";

/**
 * The Guardian — a mythical energy being made purely of light.
 * Phoenix wings, the poised neck of a white deer, peacock-plume
 * antlers and long comet tail-streamers, all sculpted from ~7000
 * GPU particles. It guides the traveller through every chapter and
 * finally transforms into pure light.
 */

const COUNT_BODY = 1600;
const COUNT_WINGS = 2600;
const COUNT_TAIL = 1800;
const COUNT_PLUME = 900;
const COUNT = COUNT_BODY + COUNT_WINGS + COUNT_TAIL + COUNT_PLUME;

const VERT = /* glsl */ `
  attribute vec3 aShape;
  attribute float aSeed;
  attribute float aSize;
  uniform float uTime;
  uniform float uAscend;
  uniform float uFlapSpeed;
  uniform float uFlapAmp;
  varying float vGlow;
  varying float vCore;

  void main() {
    vec3 p = aShape;
    float wing = smoothstep(0.35, 2.6, abs(p.x));
    float tail = smoothstep(-1.0, -4.5, p.z);

    // phoenix wing-beat: amplitude grows toward the wingtips.
    // speed & amplitude are the guardian's mood — walking, soaring, meditating
    float flap = sin(uTime * 1.7 * uFlapSpeed + abs(p.x) * 1.2) * 0.34 * uFlapAmp * wing;
    p.y += flap;
    p.z += flap * 0.25;

    // tail streamers ripple like silk in slow water
    p.x += sin(uTime * 1.4 + p.z * 1.6 + aSeed * 6.283) * 0.22 * tail;
    p.y += cos(uTime * 1.1 + p.z * 1.3 + aSeed * 6.283) * 0.18 * tail;

    // living shimmer across the whole being
    p += 0.04 * vec3(
      sin(uTime * 2.3 + aSeed * 91.0),
      cos(uTime * 2.7 + aSeed * 57.0),
      sin(uTime * 2.1 + aSeed * 73.0)
    );

    // finale: the guardian spirals inward and becomes a single light
    float a = smoothstep(0.0, 1.0, uAscend);
    float swirl = a * 7.0 + aSeed * 6.283 * a;
    vec3 target = vec3(sin(swirl), 0.4 + cos(swirl * 0.7) * 0.2, cos(swirl)) * (1.0 - a) * 0.6;
    p = mix(p, target, a * a);

    float r = length(aShape);
    vCore = 1.0 - smoothstep(0.0, 1.1, r);
    vGlow = 0.55 + 0.45 * sin(uTime * 3.0 + aSeed * 40.0);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = aSize * (1.0 + a * 1.5) * (170.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const FRAG = /* glsl */ `
  uniform vec3 uColorCore;
  uniform vec3 uColorEdge;
  uniform float uOpacity;
  varying float vGlow;
  varying float vCore;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float alpha = smoothstep(0.5, 0.04, d);
    vec3 col = mix(uColorEdge, uColorCore, vCore);
    gl_FragColor = vec4(col * (0.8 + vGlow), alpha * uOpacity * (0.35 + vGlow * 0.65));
  }
`;

function buildShape(): { shape: Float32Array; seed: Float32Array; size: Float32Array } {
  const shape = new Float32Array(COUNT * 3);
  const seed = new Float32Array(COUNT);
  const size = new Float32Array(COUNT);
  let i = 0;

  const put = (x: number, y: number, z: number, s: number) => {
    shape[i * 3] = x;
    shape[i * 3 + 1] = y;
    shape[i * 3 + 2] = z;
    seed[i] = Math.random();
    size[i] = s;
    i++;
  };

  // body — a luminous ellipsoid heart, denser toward the core
  for (let n = 0; n < COUNT_BODY; n++) {
    const u = Math.random();
    const r = Math.cbrt(u);
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    const x = r * Math.sin(ph) * Math.cos(th) * 0.45;
    const y = r * Math.sin(ph) * Math.sin(th) * 0.5;
    const z = r * Math.cos(ph) * 1.15;
    put(x, y + 0.1, z, 1.4 + Math.random() * 1.6);
  }

  // neck + head — the poise of a white deer
  const headBase = new THREE.Vector3(0, 0.25, 0.95);
  const headTop = new THREE.Vector3(0, 1.15, 1.55);
  for (let n = 0; n < COUNT_PLUME * 0.45; n++) {
    const t = Math.random();
    const p = headBase.clone().lerp(headTop, t);
    const spread = 0.16 * (1 - t * 0.5);
    put(
      p.x + (Math.random() - 0.5) * spread * 2,
      p.y + (Math.random() - 0.5) * spread,
      p.z + (Math.random() - 0.5) * spread,
      1.2 + Math.random()
    );
  }

  // antler-plumes — peacock crest arcs sweeping up and back
  const strands = 6;
  for (let n = 0; n < COUNT_PLUME * 0.55; n++) {
    const s = n % strands;
    const side = s % 2 === 0 ? 1 : -1;
    const t = Math.random();
    const a = t * Math.PI * 0.9;
    const x = side * (0.08 + Math.sin(a) * (0.25 + s * 0.09));
    const y = 1.15 + Math.sin(a) * (0.7 + s * 0.12);
    const z = 1.5 - t * (0.9 + s * 0.15);
    put(
      x + (Math.random() - 0.5) * 0.05,
      y + (Math.random() - 0.5) * 0.05,
      z + (Math.random() - 0.5) * 0.05,
      0.8 + Math.random() * 0.9
    );
  }

  // wings — two great fans of flame-feathers
  for (let n = 0; n < COUNT_WINGS; n++) {
    const side = n % 2 === 0 ? 1 : -1;
    const s = Math.pow(Math.random(), 0.8); // span 0..1, denser at root
    const c = Math.random(); // chord 0..1 (leading -> trailing edge)
    const x = side * (0.35 + s * 2.5);
    const y = 0.25 + Math.sin(s * Math.PI) * 0.55 - c * (0.4 + s * 0.9);
    const z = 0.3 - c * (0.5 + s * 1.3);
    const feather = (Math.random() - 0.5) * 0.12;
    put(x + feather, y + feather, z + feather, 0.9 + (1 - s) * 1.2 + Math.random() * 0.6);
  }

  // tail — three long streamers of stardust
  for (let n = 0; n < COUNT_TAIL; n++) {
    const strand = n % 3;
    const t = Math.pow(Math.random(), 1.2); // 0..1 along the tail
    const z = -1.0 - t * 3.6;
    const off = (strand - 1) * 0.28;
    const x = off + Math.sin(t * 9 + strand * 2.1) * 0.16 * t;
    const y = 0.05 + Math.cos(t * 7 + strand) * 0.14 * t - t * 0.25;
    const spread = 0.05 + t * 0.22;
    put(
      x + (Math.random() - 0.5) * spread,
      y + (Math.random() - 0.5) * spread,
      z + (Math.random() - 0.5) * spread * 0.5,
      (1 - t) * 1.6 + 0.4
    );
  }

  return { shape: shape.slice(0, i * 3), seed: seed.slice(0, i), size: size.slice(0, i) };
}

const _pos = new THREE.Vector3();
const _tangent = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _accent = new THREE.Color();
const LAST = CHAPTERS.length - 1;
const FINALE_ANCHOR = new THREE.Vector3(...CHAPTERS[LAST].anchor);
const ACCENTS = CHAPTERS.map((c) => new THREE.Color(c.palette.accent));

/** guardian mood at fractional chapter position f */
function moodAt(f: number) {
  const i = Math.min(LAST - 1, Math.floor(f));
  const t = Math.min(1, Math.max(0, f - i));
  const a = CHAPTERS[i].guardian;
  const b = CHAPTERS[i + 1].guardian;
  return {
    altitude: a.altitude + (b.altitude - a.altitude) * t,
    sway: a.sway + (b.sway - a.sway) * t,
    flapSpeed: a.flapSpeed + (b.flapSpeed - a.flapSpeed) * t,
    flapAmp: a.flapAmp + (b.flapAmp - a.flapAmp) * t,
  };
}

export default function Guardian() {
  const group = useRef<THREE.Group>(null);
  const core = useRef<THREE.Sprite>(null);

  const { geometry, material } = useMemo(() => {
    const { shape, seed, size } = buildShape();
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(shape, 3));
    geo.setAttribute("aShape", new THREE.BufferAttribute(shape, 3));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: {
        uTime: { value: 0 },
        uAscend: { value: 0 },
        uOpacity: { value: 1 },
        uFlapSpeed: { value: 1 },
        uFlapAmp: { value: 1 },
        uColorCore: { value: new THREE.Color("#ffdf9e") },
        uColorEdge: { value: new THREE.Color("#8f7bff") },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geometry: geo, material: mat };
  }, []);

  const coreMaterial = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: getGlowTexture(),
        color: new THREE.Color("#ffe7b0"),
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useFrame(({ clock }, delta) => {
    if (!group.current) return;
    const t = clock.elapsedTime;
    const smooth = useApp.getState().smooth;

    // fly ahead of the camera, tracing the story path
    const u = progressToParam(smooth);
    lookCurve.getPoint(Math.min(1, u + 0.05), _pos);
    lookCurve.getTangent(Math.min(1, u + 0.05), _tangent);

    // the guardian's mood shifts with each world: walking low among
    // forest roots, soaring through the galaxy, sitting almost still
    // in meditation above the healing islands
    const f = THREE.MathUtils.clamp(smooth * CHAPTERS.length - 0.5, 0, LAST);
    const mood = moodAt(f);
    _pos.x += Math.sin(t * 0.45) * mood.sway + 2.2;
    _pos.y += Math.sin(t * 0.8 * mood.flapSpeed) * 0.5 * mood.sway + mood.altitude;
    _pos.z += Math.cos(t * 0.3) * 0.4;

    // finale — glide to the point of transformation
    const ascend = THREE.MathUtils.smoothstep(chapterLocal(smooth, LAST), 0.15, 0.8);
    if (ascend > 0) {
      _pos.lerp(FINALE_ANCHOR, ascend);
    }

    group.current.position.lerp(_pos, 1 - Math.exp(-2.5 * delta));

    // face the direction of travel
    _lookTarget.copy(group.current.position).add(_tangent.multiplyScalar(4));
    group.current.lookAt(_lookTarget);

    material.uniforms.uTime.value = t;
    material.uniforms.uAscend.value = ascend;
    material.uniforms.uFlapSpeed.value = mood.flapSpeed;
    material.uniforms.uFlapAmp.value = mood.flapAmp;

    // the guardian takes on the color of each world it enters
    const ci = Math.min(CHAPTERS.length - 2, Math.floor(f));
    _accent.copy(ACCENTS[ci]).lerp(ACCENTS[ci + 1], f - ci);
    (material.uniforms.uColorEdge.value as THREE.Color).lerp(_accent, 1 - Math.exp(-2 * delta));

    if (core.current) {
      const pulse = 1 + Math.sin(t * 2.2) * 0.15;
      const s = (1.3 + ascend * 1.3) * pulse;
      core.current.scale.setScalar(s);
      coreMaterial.opacity = 0.5 - ascend * 0.2;
    }
  });

  return (
    <group ref={group} scale={1.5}>
      <points geometry={geometry} material={material} frustumCulled={false} />
      <sprite ref={core} material={coreMaterial} position={[0, 0.15, 0.2]} />
      <pointLight color="#ffd9a0" intensity={10} distance={24} decay={2} />
    </group>
  );
}

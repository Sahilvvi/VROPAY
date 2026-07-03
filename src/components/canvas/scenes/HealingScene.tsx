"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import Fireflies from "../Fireflies";

const FALL_VERT = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  uniform float uHeight;
  varying float vLife;

  void main() {
    vec3 p = position;
    float life = mod(uTime * (0.55 + aSeed * 0.4) + aSeed * 4.0, 1.0);
    p.y -= life * uHeight;
    p.x += sin(life * 8.0 + aSeed * 30.0) * 0.08 * life;
    vLife = 1.0 - life;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = (1.4 + aSeed * 1.4) * (110.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const FALL_FRAG = /* glsl */ `
  varying float vLife;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float alpha = smoothstep(0.5, 0.08, d);
    gl_FragColor = vec4(0.75, 0.92, 1.0, alpha * vLife * 0.7);
  }
`;

function Waterfall({ position, height = 7 }: { position: [number, number, number]; height?: number }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: FALL_VERT,
        fragmentShader: FALL_FRAG,
        uniforms: { uTime: { value: 0 }, uHeight: { value: height } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [height]
  );

  const geometry = useMemo(() => {
    const count = 320;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 0.9;
      pos[i * 3 + 1] = 0;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.4;
      seeds[i] = Math.random();
    }
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    return geo;
  }, []);

  useFrame(({ clock }) => {
    material.uniforms.uTime.value = clock.elapsedTime;
  });

  return <points geometry={geometry} material={material} position={position} frustumCulled={false} />;
}

function Island({
  position,
  scale = 1,
  seed = 0,
}: {
  position: [number, number, number];
  scale?: number;
  seed?: number;
}) {
  const group = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.elapsedTime;
    group.current.position.y = position[1] + Math.sin(t * 0.5 + seed * 3.7) * 0.35;
    group.current.rotation.y = seed + Math.sin(t * 0.15 + seed) * 0.05;
  });

  return (
    <group ref={group} position={position} scale={scale}>
      {/* rock underside */}
      <mesh rotation={[Math.PI, 0.4 + seed, 0]} position={[0, -0.7, 0]}>
        <coneGeometry args={[1.8, 2.6, 7]} />
        <meshStandardMaterial color="#2b2f3e" roughness={0.95} flatShading />
      </mesh>
      {/* grass top */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[1.82, 1.6, 0.5, 9]} />
        <meshStandardMaterial color="#2f6e4f" roughness={0.9} flatShading />
      </mesh>
      {/* soft luminous plants */}
      {[0, 1, 2].map((k) => {
        const a = seed * 2 + (k / 3) * Math.PI * 2;
        return (
          <mesh key={k} position={[Math.cos(a) * 1.0, 0.45, Math.sin(a) * 1.0]}>
            <sphereGeometry args={[0.16, 8, 8]} />
            <meshBasicMaterial color="#9dffc9" toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
}

/**
 * Chapter IV — Wellness Engineering.
 * Floating healing islands, luminous waterfalls, fireflies and a
 * shaft of god-light — a sanctuary in mid-air.
 */
export default function HealingScene() {
  const lightCone = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#bfffe0",
        transparent: true,
        opacity: 0.06,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    []
  );

  return (
    <group>
      <Island position={[0, 0, 0]} scale={1.6} seed={1} />
      <Island position={[-5.5, 2.4, -3]} scale={1} seed={2} />
      <Island position={[5, 3.2, -4]} scale={0.8} seed={3} />
      <Island position={[3.5, -2.6, 2.5]} scale={0.7} seed={4} />

      <Waterfall position={[0.8, 0.1, 0.6]} height={7} />
      <Waterfall position={[-5.2, 2.5, -2.7]} height={6} />

      {/* lotus of light on the main island */}
      <group position={[0, 1.1, 0]}>
        <mesh>
          <torusGeometry args={[0.5, 0.07, 10, 40]} />
          <meshBasicMaterial color="#ffd9a0" toneMapped={false} transparent opacity={0.9} />
        </mesh>
        <mesh position={[0, 0.15, 0]}>
          <sphereGeometry args={[0.22, 16, 16]} />
          <meshBasicMaterial color="#fff3d0" toneMapped={false} />
        </mesh>
      </group>

      {/* god-light */}
      <mesh position={[0, 7, 0]} material={lightCone}>
        <coneGeometry args={[5, 14, 24, 1, true]} />
      </mesh>

      {/* healing crystals humming on the outer islands */}
      {[
        [-5.5, 3.6, -3],
        [5, 4.3, -4],
        [3.5, -1.6, 2.5],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[0.3, i * 2.1, 0.2]}>
          <octahedronGeometry args={[0.34, 0]} />
          <meshBasicMaterial color="#b4ffd2" transparent opacity={0.85} toneMapped={false} />
        </mesh>
      ))}

      <Fireflies count={110} color="#aef2c3" area={[16, 9, 14]} size={1.5} speed={0.9} />
      {/* petals drifting down from unseen blossoms */}
      <Fireflies count={60} color="#ffc4d8" area={[16, 10, 14]} size={1.6} speed={0.35} rise={-0.3} position={[0, 3, 0]} />
      <pointLight position={[0, 4, 3]} color="#9dffc9" intensity={18} distance={30} decay={2} />
      <directionalLight position={[4, 10, 4]} color="#dfffe9" intensity={1.2} />
    </group>
  );
}

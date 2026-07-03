"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { getGlowTexture } from "@/lib/textures";
import Fireflies from "../Fireflies";

interface RingSpec {
  radius: number;
  tilt: [number, number, number];
  speed: number;
  books: number;
  color: string;
}

/** One tilted orbit of floating books circling the sun of knowledge. */
function BookRing({ spec }: { spec: RingSpec }) {
  const orbit = useRef<THREE.Group>(null);
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (orbit.current) orbit.current.rotation.y = t * spec.speed;
    if (mesh.current) {
      for (let i = 0; i < spec.books; i++) {
        const a = (i / spec.books) * Math.PI * 2;
        dummy.position.set(Math.cos(a) * spec.radius, Math.sin(a * 3 + t) * 0.25, Math.sin(a) * spec.radius);
        dummy.rotation.set(Math.sin(t * 0.8 + i) * 0.3, a + Math.PI / 2, 0.35);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        mesh.current.setMatrixAt(i, dummy.matrix);
      }
      mesh.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group rotation={spec.tilt}>
      <group ref={orbit}>
        <instancedMesh ref={mesh} args={[undefined, undefined, spec.books]}>
          <boxGeometry args={[0.5, 0.68, 0.09]} />
          <meshStandardMaterial color={spec.color} emissive={spec.color} emissiveIntensity={0.35} roughness={0.6} />
        </instancedMesh>
      </group>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[spec.radius, 0.008, 8, 128]} />
        <meshBasicMaterial color="#ffcf8e" transparent opacity={0.25} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

/**
 * Section E — Edtech · The Infinite Library of Knowledge.
 * A radiant sun of knowledge orbited by the great books — Gita,
 * quantum physics, neuroscience, Ayurveda — knowledge planets, loose
 * pages fluttering upward and golden ink flowing into space.
 */
export default function LibraryScene() {
  const sunCore = useRef<THREE.Mesh>(null);
  const planets = useRef<THREE.Group>(null);
  const pages = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const PAGES = 30;

  const rings: RingSpec[] = useMemo(
    () => [
      { radius: 3.4, tilt: [0.35, 0, 0.12], speed: 0.22, books: 9, color: "#ffb35e" },
      { radius: 4.8, tilt: [-0.28, 0.3, -0.2], speed: -0.16, books: 12, color: "#8f7bff" },
      { radius: 6.2, tilt: [0.15, -0.2, 0.42], speed: 0.11, books: 14, color: "#5ee6d0" },
    ],
    []
  );

  const pageSeeds = useMemo(
    () =>
      Array.from({ length: PAGES }, () => ({
        r: 2 + Math.random() * 6,
        a: Math.random() * Math.PI * 2,
        h: Math.random() * 8 - 3,
        s: 0.4 + Math.random() * 0.6,
        v: 0.25 + Math.random() * 0.5,
      })),
    []
  );

  const glowMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: getGlowTexture(),
        color: "#ffd9a0",
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (sunCore.current) {
      sunCore.current.rotation.y = t * 0.3;
      sunCore.current.scale.setScalar(1 + Math.sin(t * 1.3) * 0.06);
    }
    if (planets.current) planets.current.rotation.y = t * 0.06;

    // loose pages flutter upward like freed thoughts
    if (pages.current) {
      pageSeeds.forEach((p, i) => {
        const y = ((p.h + t * p.v) % 9) - 3;
        dummy.position.set(
          Math.cos(p.a + t * 0.08) * p.r,
          y,
          Math.sin(p.a + t * 0.08) * p.r
        );
        dummy.rotation.set(
          Math.sin(t * 1.6 + i) * 0.7,
          t * 0.4 + i,
          Math.cos(t * 1.2 + i * 2.1) * 0.5
        );
        dummy.scale.setScalar(p.s);
        dummy.updateMatrix();
        pages.current!.setMatrixAt(i, dummy.matrix);
      });
      pages.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* the sun of knowledge */}
      <mesh ref={sunCore}>
        <icosahedronGeometry args={[1.1, 1]} />
        <meshBasicMaterial color="#ffe3ae" toneMapped={false} />
      </mesh>
      <sprite material={glowMat} scale={[7, 7, 1]} />

      {rings.map((spec, i) => (
        <BookRing key={i} spec={spec} />
      ))}

      {/* loose pages */}
      <instancedMesh ref={pages} args={[undefined, undefined, PAGES]}>
        <planeGeometry args={[0.34, 0.46]} />
        <meshBasicMaterial color="#fdf6e0" transparent opacity={0.85} side={THREE.DoubleSide} toneMapped={false} />
      </instancedMesh>

      {/* floating scrolls */}
      {[
        [4.5, 2.4, 2.5],
        [-5, 1.2, 3],
        [-2.5, -2.2, -4],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[0.3, i * 1.8, Math.PI / 2.2]}>
          <cylinderGeometry args={[0.11, 0.11, 1.1, 10]} />
          <meshStandardMaterial color="#efe0bd" emissive="#5e4a26" emissiveIntensity={0.4} roughness={0.7} />
        </mesh>
      ))}

      {/* knowledge planets */}
      <group ref={planets}>
        <mesh position={[8.5, 1.6, -2]}>
          <sphereGeometry args={[0.7, 20, 20]} />
          <meshStandardMaterial color="#4a6fd8" emissive="#22336e" emissiveIntensity={0.6} roughness={0.7} />
        </mesh>
        <group position={[-8, -1.2, 1.5]}>
          <mesh>
            <sphereGeometry args={[0.55, 20, 20]} />
            <meshStandardMaterial color="#c98cff" emissive="#5a2e8a" emissiveIntensity={0.6} roughness={0.7} />
          </mesh>
          <mesh rotation={[1.2, 0, 0.3]}>
            <torusGeometry args={[0.95, 0.03, 8, 48]} />
            <meshBasicMaterial color="#e8c9ff" transparent opacity={0.6} toneMapped={false} />
          </mesh>
        </group>
      </group>

      {/* light beam falling across the library */}
      <mesh position={[3, 7, -3]} rotation={[0, 0, -0.5]}>
        <coneGeometry args={[3.4, 14, 18, 1, true]} />
        <meshBasicMaterial
          color="#ffd9a0"
          transparent
          opacity={0.05}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* golden ink dust */}
      <Fireflies count={90} color="#ffcf8e" area={[16, 10, 16]} size={1.2} speed={0.6} rise={0.2} />

      <pointLight color="#ffcf8e" intensity={24} distance={36} decay={2} />
    </group>
  );
}

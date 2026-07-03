"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { getGlowTexture } from "@/lib/textures";
import Fireflies from "../Fireflies";

/**
 * Section C — Verified Experts · The Temple of Wisdom.
 * A floating marble sanctum: massive columns, candlelight, rotating
 * sacred geometry, books circling the altar, and experts appearing
 * as living holograms of light. Golden sun pours through everything.
 */
export default function TempleScene() {
  const sacred = useRef<THREE.Group>(null);
  const books = useRef<THREE.InstancedMesh>(null);
  const holos = useRef<THREE.Group>(null);
  const candles = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const BOOKS = 14;
  const CANDLES = 12;

  const marble = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#e8dcc8",
        emissive: "#3a3020",
        emissiveIntensity: 0.25,
        roughness: 0.55,
      }),
    []
  );

  const glowMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: getGlowTexture(),
        color: "#ffe6b0",
        transparent: true,
        opacity: 0.75,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (sacred.current) {
      sacred.current.rotation.y = t * 0.15;
      sacred.current.position.y = 4.1 + Math.sin(t * 0.6) * 0.15;
    }
    if (books.current) {
      for (let i = 0; i < BOOKS; i++) {
        const a = (i / BOOKS) * Math.PI * 2 + t * 0.12;
        const r = 3.6 + Math.sin(i * 2.2) * 0.5;
        dummy.position.set(Math.cos(a) * r, 2.6 + Math.sin(t * 0.7 + i * 1.8) * 0.4, Math.sin(a) * r);
        dummy.rotation.set(Math.sin(t * 0.5 + i) * 0.25, a + Math.PI / 2, 0.3);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        books.current.setMatrixAt(i, dummy.matrix);
      }
      books.current.instanceMatrix.needsUpdate = true;
    }
    if (candles.current) {
      for (let i = 0; i < CANDLES; i++) {
        const a = (i / CANDLES) * Math.PI * 2 + 0.26;
        const flicker = 0.85 + 0.3 * Math.sin(t * 7 + i * 12.7) * Math.sin(t * 3.1 + i);
        dummy.position.set(Math.cos(a) * 5.0, 0.6, Math.sin(a) * 5.0);
        dummy.scale.set(0.09 * flicker, 0.14 * flicker, 0.09 * flicker);
        dummy.updateMatrix();
        candles.current.setMatrixAt(i, dummy.matrix);
      }
      candles.current.instanceMatrix.needsUpdate = true;
    }
    if (holos.current) {
      holos.current.children.forEach((h, i) => {
        h.position.y = 1.55 + Math.sin(t * 0.9 + i * 2.4) * 0.15;
        h.rotation.y = t * 0.4 + i;
        const m = ((h as THREE.Group).children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial;
        m.opacity = 0.35 + 0.15 * Math.sin(t * 2.2 + i * 3.1);
      });
    }
  });

  const columns = useMemo(() => {
    const out: [number, number][] = [];
    const n = 8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      out.push([Math.cos(a) * 5.6, Math.sin(a) * 5.6]);
    }
    return out;
  }, []);

  // experts as living holograms around the altar
  const holograms: [number, number][] = useMemo(
    () => [
      [2.6, 1.2],
      [-2.8, 0.6],
      [0.4, -2.9],
    ],
    []
  );

  return (
    <group position={[0, -3, 0]}>
      {/* floating foundation & stairs */}
      <mesh position={[0, -1.3, 0]}>
        <cylinderGeometry args={[8.4, 6.2, 1.1, 24]} />
        <meshStandardMaterial color="#cbb896" roughness={0.7} flatShading />
      </mesh>
      <mesh position={[0, -0.45, 0]}>
        <cylinderGeometry args={[7.2, 8.0, 0.7, 24]} />
        <primitive object={marble} attach="material" />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[6.2, 7.0, 0.5, 24]} />
        <meshStandardMaterial color="#efe4cf" roughness={0.6} />
      </mesh>

      {/* columns */}
      {columns.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 2.1, 0]}>
            <cylinderGeometry args={[0.34, 0.42, 3.8, 10]} />
            <primitive object={marble} attach="material" />
          </mesh>
          <mesh position={[0, 4.15, 0]}>
            <boxGeometry args={[1.0, 0.32, 1.0]} />
            <meshStandardMaterial color="#d9c9a8" roughness={0.6} />
          </mesh>
        </group>
      ))}
      {/* architrave ring */}
      <mesh position={[0, 4.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[5.6, 0.28, 8, 32]} />
        <meshStandardMaterial color="#d9c9a8" roughness={0.65} flatShading />
      </mesh>

      {/* rotating sacred geometry above the altar */}
      <group ref={sacred} position={[0, 4.1, 0]}>
        <mesh>
          <icosahedronGeometry args={[1.15, 0]} />
          <meshBasicMaterial color="#ffd98e" wireframe transparent opacity={0.8} toneMapped={false} />
        </mesh>
        <mesh rotation={[0.6, 0.4, 0]}>
          <octahedronGeometry args={[0.7, 0]} />
          <meshBasicMaterial color="#fff3d2" wireframe transparent opacity={0.9} toneMapped={false} />
        </mesh>
        <sprite material={glowMat} scale={[3.4, 3.4, 1]} />
      </group>

      {/* altar flame */}
      <mesh position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.55, 0.7, 1.1, 10]} />
        <primitive object={marble} attach="material" />
      </mesh>
      <mesh position={[0, 1.6, 0]}>
        <sphereGeometry args={[0.22, 12, 12]} />
        <meshBasicMaterial color="#ffedc4" toneMapped={false} />
      </mesh>

      {/* floating books circling the sanctum */}
      <instancedMesh ref={books} args={[undefined, undefined, BOOKS]}>
        <boxGeometry args={[0.42, 0.58, 0.08]} />
        <meshStandardMaterial color="#8a5c2e" emissive="#5e3a14" emissiveIntensity={0.5} roughness={0.6} />
      </instancedMesh>

      {/* candles around the platform edge */}
      <instancedMesh ref={candles} args={[undefined, undefined, CANDLES]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial color="#ffca7a" toneMapped={false} />
      </instancedMesh>

      {/* experts as holograms of light */}
      <group ref={holos}>
        {holograms.map(([x, z], i) => (
          <group key={i} position={[x, 1.55, z]}>
            <mesh>
              <coneGeometry args={[0.34, 1.15, 8, 1, true]} />
              <meshBasicMaterial
                color="#bfe8ff"
                transparent
                opacity={0.4}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                side={THREE.DoubleSide}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[0, 0.85, 0]}>
              <sphereGeometry args={[0.2, 12, 12]} />
              <meshBasicMaterial color="#e8f6ff" transparent opacity={0.75} toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>

      {/* golden light rays */}
      <mesh position={[-3, 8, -2]} rotation={[0, 0, 0.4]}>
        <coneGeometry args={[3.8, 15, 20, 1, true]} />
        <meshBasicMaterial
          color="#ffdf9e"
          transparent
          opacity={0.055}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* drifting golden motes */}
      <Fireflies count={90} color="#ffe2a8" area={[16, 9, 16]} size={1.3} speed={0.5} position={[0, 3, 0]} />

      <pointLight position={[0, 4.2, 0]} color="#ffdf9e" intensity={24} distance={26} decay={2} />
      <directionalLight position={[-8, 10, 4]} color="#ffe8c4" intensity={2.2} />
    </group>
  );
}

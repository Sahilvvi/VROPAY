"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { getGlowTexture } from "@/lib/textures";
import Fireflies from "../Fireflies";

/**
 * Section G — Community Café · The Living Creative Hub.
 * A glass pavilion in golden-hour light: coffee steam curling from
 * cups, pendant lamps, plants, a bookshelf wall, a softly pulsing
 * music visualizer — the warmth of a place where people create.
 */
export default function CafeScene() {
  const visualizer = useRef<THREE.InstancedMesh>(null);
  const pendants = useRef<THREE.Group>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const BARS = 14;

  const sunMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: getGlowTexture(),
        color: "#ffb877",
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  const glass = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#ffe8cf",
        transparent: true,
        opacity: 0.08,
        roughness: 0.15,
        side: THREE.DoubleSide,
      }),
    []
  );

  const wood = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#5e3c26", roughness: 0.85 }),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;

    // the music made visible — a gentle pulse, never aggressive
    if (visualizer.current) {
      for (let i = 0; i < BARS; i++) {
        const a = (i / BARS) * Math.PI * 2;
        const h = 0.25 + Math.abs(Math.sin(t * 2.2 + i * 1.9) * Math.sin(t * 0.8 + i)) * 0.9;
        dummy.position.set(Math.cos(a) * 1.6, 2.2 + h / 2, Math.sin(a) * 1.6 - 3.5);
        dummy.scale.set(0.12, h, 0.12);
        dummy.updateMatrix();
        visualizer.current.setMatrixAt(i, dummy.matrix);
      }
      visualizer.current.instanceMatrix.needsUpdate = true;
    }

    if (pendants.current) {
      pendants.current.children.forEach((p, i) => {
        p.rotation.z = Math.sin(t * 0.7 + i * 2.3) * 0.06;
      });
    }
  });

  const tables: [number, number][] = useMemo(
    () => [
      [-3.2, 1.5],
      [-1, 3],
      [2.6, 2],
      [3.6, -1.2],
      [-3.8, -1.8],
    ],
    []
  );

  return (
    <group position={[0, -2, 0]}>
      {/* warm floor */}
      <mesh position={[0, -0.3, 0]}>
        <cylinderGeometry args={[9.5, 8.5, 0.5, 26]} />
        <meshStandardMaterial color="#3e2417" roughness={0.9} flatShading />
      </mesh>

      {/* glass pavilion — thin frame + transparent walls */}
      <group>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 6.4, 2.2, Math.sin(a) * 6.4]}>
              <boxGeometry args={[0.16, 4.4, 0.16]} />
              <primitive object={wood} attach="material" />
            </mesh>
          );
        })}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
          return (
            <mesh
              key={i}
              position={[Math.cos(a) * 6.4, 2.2, Math.sin(a) * 6.4]}
              rotation={[0, -a + Math.PI / 2, 0]}
            >
              <planeGeometry args={[6.1, 4.4]} />
              <primitive object={glass} attach="material" />
            </mesh>
          );
        })}
        {/* roof ring */}
        <mesh position={[0, 4.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[6.4, 0.2, 8, 30]} />
          <primitive object={wood} attach="material" />
        </mesh>
      </group>

      {/* tables with glowing cups + steam */}
      {tables.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.55, 0]}>
            <cylinderGeometry args={[0.7, 0.08, 0.1, 12]} />
            <primitive object={wood} attach="material" />
          </mesh>
          <mesh position={[0, 0.28, 0]}>
            <cylinderGeometry args={[0.07, 0.07, 0.55, 8]} />
            <primitive object={wood} attach="material" />
          </mesh>
          <mesh position={[0.18, 0.68, 0.1]}>
            <cylinderGeometry args={[0.07, 0.05, 0.1, 10]} />
            <meshBasicMaterial color="#ffdcae" toneMapped={false} />
          </mesh>
          <Fireflies
            count={8}
            color="#fff4e4"
            area={[0.25, 1.6, 0.25]}
            size={0.8}
            speed={0.6}
            rise={0.45}
            position={[0.18, 1.5, 0.1]}
          />
        </group>
      ))}

      {/* bookshelf wall with glowing spines */}
      <group position={[0, 1.4, 5.2]} rotation={[0, Math.PI, 0]}>
        <mesh>
          <boxGeometry args={[4.4, 2.8, 0.4]} />
          <primitive object={wood} attach="material" />
        </mesh>
        {Array.from({ length: 18 }).map((_, i) => (
          <mesh
            key={i}
            position={[-1.85 + (i % 9) * 0.46, i < 9 ? 0.62 : -0.5, 0.22]}
          >
            <boxGeometry args={[0.3, 0.8, 0.06]} />
            <meshBasicMaterial
              color={["#ffca7a", "#8fd8ff", "#b4ffd2", "#ffb0a0"][i % 4]}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>

      {/* music visualizer sculpture (podcast / creator corner) */}
      <instancedMesh ref={visualizer} args={[undefined, undefined, BARS]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#ffd9a0" toneMapped={false} />
      </instancedMesh>

      {/* pendant lights */}
      <group ref={pendants}>
        {[
          [-2, 1],
          [0.5, -0.5],
          [3, 1.5],
        ].map(([x, z], i) => (
          <group key={i} position={[x, 4.4, z]}>
            <mesh position={[0, -0.6, 0]}>
              <cylinderGeometry args={[0.01, 0.01, 1.2, 4]} />
              <meshBasicMaterial color="#7a5a3a" />
            </mesh>
            <mesh position={[0, -1.3, 0]}>
              <sphereGeometry args={[0.16, 12, 12]} />
              <meshBasicMaterial color="#ffd9a0" toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>

      {/* plants at the entrance */}
      {[
        [5.2, 2.8],
        [-5.4, 2.2],
        [4.8, -3],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.3, 0.22, 0.5, 8]} />
            <meshStandardMaterial color="#7a4a30" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.85, 0]}>
            <coneGeometry args={[0.5, 1.1, 7]} />
            <meshStandardMaterial color="#2e7a4a" emissive="#123c22" emissiveIntensity={0.5} roughness={0.85} flatShading />
          </mesh>
        </group>
      ))}

      {/* golden hour pouring through the glass */}
      <sprite material={sunMat} position={[-9, 5, -8]} scale={[10, 10, 1]} />
      <directionalLight position={[-8, 6, -6]} color="#ffb877" intensity={2.6} />
      <pointLight position={[0, 3.4, 0]} color="#ffd9a0" intensity={18} distance={22} decay={2} />

      {/* warm dust in the light */}
      <Fireflies count={60} color="#ffe0b0" area={[12, 5, 12]} size={1.1} speed={0.4} position={[0, 2.5, 0]} />
    </group>
  );
}

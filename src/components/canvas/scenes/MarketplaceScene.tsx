"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { getGlowTexture } from "@/lib/textures";
import Fireflies from "../Fireflies";

/**
 * Chapter VI — Conscious Marketplace.
 * A creative village at dusk: artisan homes gathered around a warm
 * central fire, floating lanterns rising into the night — a place
 * where people trade what they love.
 */
export default function MarketplaceScene() {
  const houses = useRef<THREE.InstancedMesh>(null);
  const roofs = useRef<THREE.InstancedMesh>(null);
  const windows = useRef<THREE.InstancedMesh>(null);
  const fire = useRef<THREE.Sprite>(null);

  const layout = useMemo(() => {
    const items: { pos: THREE.Vector3; rot: number; w: number; h: number }[] = [];
    const count = 22;
    for (let i = 0; i < count; i++) {
      const ring = i < 9 ? 0 : 1;
      const a = (i / (ring === 0 ? 9 : 13)) * Math.PI * 2 + ring * 0.4;
      const r = ring === 0 ? 4.2 : 7.2;
      items.push({
        pos: new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r),
        rot: -a + Math.PI / 2,
        w: 0.9 + Math.random() * 0.7,
        h: 1.1 + Math.random() * 1.0,
      });
    }
    return items;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  const fireMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: getGlowTexture(),
        color: "#ffb45e",
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;

    // static instances only need placing once, but it's cheap and keeps
    // the windows flickering like real hearth-light
    if (houses.current && roofs.current && windows.current) {
      layout.forEach((h, i) => {
        dummy.position.copy(h.pos).setY(h.h / 2 - 0.55);
        dummy.rotation.set(0, h.rot, 0);
        dummy.scale.set(h.w, h.h, h.w);
        dummy.updateMatrix();
        houses.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.copy(h.pos).setY(h.h - 0.55 + h.w * 0.36);
        dummy.rotation.set(0, h.rot + Math.PI / 4, 0);
        dummy.scale.set(h.w * 1.05, h.w * 0.75, h.w * 1.05);
        dummy.updateMatrix();
        roofs.current!.setMatrixAt(i, dummy.matrix);

        const flicker = 0.8 + 0.25 * Math.sin(t * 6 + i * 12.9) * Math.sin(t * 2.3 + i);
        dummy.position.copy(h.pos).setY(h.h * 0.45 - 0.55);
        // pull the window slightly toward the village center so it faces inward
        dummy.position.multiplyScalar(0.965);
        dummy.rotation.set(0, h.rot, 0);
        dummy.scale.set(0.22 * flicker, 0.28 * flicker, 0.22);
        dummy.updateMatrix();
        windows.current!.setMatrixAt(i, dummy.matrix);
      });
      houses.current.instanceMatrix.needsUpdate = true;
      roofs.current.instanceMatrix.needsUpdate = true;
      windows.current.instanceMatrix.needsUpdate = true;
    }

    if (fire.current) {
      fire.current.scale.setScalar(3.6 + Math.sin(t * 5.1) * 0.25 + Math.sin(t * 13.7) * 0.12);
    }
  });

  return (
    <group position={[0, -1.5, 0]}>
      {/* village ground */}
      <mesh position={[0, -0.85, 0]}>
        <cylinderGeometry args={[9.5, 8.2, 0.6, 28]} />
        <meshStandardMaterial color="#241510" roughness={1} flatShading />
      </mesh>

      <instancedMesh ref={houses} args={[undefined, undefined, layout.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#3a2418" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={roofs} args={[undefined, undefined, layout.length]}>
        <coneGeometry args={[0.85, 1, 4]} />
        <meshStandardMaterial color="#57301c" roughness={0.85} flatShading />
      </instancedMesh>
      <instancedMesh ref={windows} args={[undefined, undefined, layout.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#ffc46b" toneMapped={false} />
      </instancedMesh>

      {/* the gathering fire */}
      <sprite ref={fire} material={fireMat} position={[0, 0.4, 0]} />
      <pointLight position={[0, 1.2, 0]} color="#ffab52" intensity={30} distance={26} decay={2} />

      {/* lanterns released into the sky */}
      <Fireflies count={60} color="#ffc46b" area={[16, 14, 16]} size={2.2} speed={0.35} rise={0.55} position={[0, 6, 0]} />
      <directionalLight position={[-6, 8, 4]} color="#41304f" intensity={0.8} />
    </group>
  );
}

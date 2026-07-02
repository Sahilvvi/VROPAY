"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { getGlowTexture } from "@/lib/textures";
import Fireflies from "../Fireflies";

/**
 * Chapter III — Community.
 * A constellation of souls: Creators, Users and Nimits, each a small
 * light, joined by threads of shared subjects into one breathing network.
 */
export default function CommunityScene() {
  const souls = useRef<THREE.InstancedMesh>(null);
  const shell = useRef<THREE.Group>(null);

  const { positions, connections, tints } = useMemo(() => {
    const count = 150;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < count; i++) {
      const v = new THREE.Vector3().randomDirection();
      v.multiplyScalar(5 + Math.random() * 3.5);
      v.y *= 0.75;
      pts.push(v);
    }
    const lines: number[] = [];
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        if (pts[i].distanceTo(pts[j]) < 2.7) {
          lines.push(...pts[i].toArray(), ...pts[j].toArray());
        }
      }
    }
    // three kinds of souls: Creators (gold), Users (aqua), Nimits (white)
    const palette = [new THREE.Color("#ffcf8e"), new THREE.Color("#5ee6d0"), new THREE.Color("#f2f7ff")];
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const c = palette[i % 3 === 0 ? 0 : i % 7 === 0 ? 2 : 1];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    return { positions: pts, connections: new Float32Array(lines), tints: colors };
  }, []);

  const lineGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(connections, 3));
    return geo;
  }, [connections]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const heartMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: getGlowTexture(),
        color: "#7df0dc",
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (souls.current) {
      positions.forEach((p, i) => {
        const breathe = 1 + 0.35 * Math.sin(t * 1.4 + i * 2.3);
        dummy.position.copy(p);
        dummy.position.y += Math.sin(t * 0.7 + i) * 0.18;
        dummy.scale.setScalar(0.1 * breathe);
        dummy.updateMatrix();
        souls.current!.setMatrixAt(i, dummy.matrix);
      });
      souls.current.instanceMatrix.needsUpdate = true;
    }
    if (shell.current) shell.current.rotation.y = t * 0.05;
  });

  const instancedGeometry = useMemo(() => {
    const geo = new THREE.SphereGeometry(1, 10, 10);
    return geo;
  }, []);

  return (
    <group>
      <group ref={shell}>
        <instancedMesh
          ref={(m) => {
            souls.current = m;
            if (m && !m.instanceColor) {
              m.instanceColor = new THREE.InstancedBufferAttribute(tints, 3);
            }
          }}
          args={[instancedGeometry, undefined, positions.length]}
        >
          <meshBasicMaterial toneMapped={false} />
        </instancedMesh>
        <lineSegments geometry={lineGeometry}>
          <lineBasicMaterial
            color="#3fbfae"
            transparent
            opacity={0.22}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </lineSegments>
      </group>

      {/* the shared heart of the community */}
      <sprite material={heartMat} scale={[5, 5, 1]} />
      <Fireflies count={70} color="#8ff0df" area={[18, 10, 18]} size={1.2} speed={0.7} />
      <pointLight color="#5ee6d0" intensity={14} distance={30} decay={2} />
    </group>
  );
}

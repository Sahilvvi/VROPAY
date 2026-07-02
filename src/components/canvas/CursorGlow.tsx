"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useApp } from "@/lib/store";
import { getGlowTexture } from "@/lib/textures";

const RIPPLE_COUNT = 4;
const _dir = new THREE.Vector3();
const _target = new THREE.Vector3();

/**
 * The visitor's own light. A soft orb of energy follows the cursor
 * through the 3D world, and every click releases an expanding ripple
 * of light — the world answers your touch.
 */
export default function CursorGlow() {
  const orb = useRef<THREE.Group>(null);
  const ripples = useRef<THREE.Mesh[]>([]);
  const rippleAges = useRef<number[]>(new Array(RIPPLE_COUNT).fill(Infinity));
  const nextRipple = useRef(0);
  const clicked = useRef(false);

  const orbMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: getGlowTexture(),
        color: "#fff3d2",
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  const rippleMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#ffe9b0",
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false,
      }),
    []
  );

  useEffect(() => {
    const onDown = () => {
      clicked.current = true;
    };
    window.addEventListener("pointerdown", onDown, { passive: true });
    return () => window.removeEventListener("pointerdown", onDown);
  }, []);

  useFrame(({ camera }, delta) => {
    if (!orb.current) return;
    const { pointer } = useApp.getState();

    // project the cursor into the world, a fixed depth ahead of the camera
    _dir.set(pointer.x, -pointer.y, 0.5).unproject(camera).sub(camera.position).normalize();
    _target.copy(camera.position).addScaledVector(_dir, 9);
    orb.current.position.lerp(_target, 1 - Math.exp(-8 * delta));

    // release a ripple on click
    if (clicked.current) {
      clicked.current = false;
      const i = nextRipple.current;
      nextRipple.current = (i + 1) % RIPPLE_COUNT;
      rippleAges.current[i] = 0;
      const m = ripples.current[i];
      if (m) {
        m.position.copy(orb.current.position);
        m.quaternion.copy(camera.quaternion);
      }
    }

    // animate active ripples
    for (let i = 0; i < RIPPLE_COUNT; i++) {
      const m = ripples.current[i];
      if (!m) continue;
      const age = rippleAges.current[i];
      if (age > 1.4) {
        m.visible = false;
        continue;
      }
      rippleAges.current[i] = age + delta;
      const t = age / 1.4;
      m.visible = true;
      m.scale.setScalar(0.3 + t * 4.2);
      (m.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.5;
    }
  });

  return (
    <>
      <group ref={orb}>
        <sprite material={orbMat} scale={[0.9, 0.9, 1]} />
        <pointLight color="#ffe9b0" intensity={6} distance={12} decay={2} />
      </group>
      {Array.from({ length: RIPPLE_COUNT }).map((_, i) => (
        <mesh
          key={i}
          ref={(m) => {
            if (m) ripples.current[i] = m;
          }}
          material={rippleMat.clone()}
          visible={false}
        >
          <ringGeometry args={[0.92, 1, 48]} />
        </mesh>
      ))}
    </>
  );
}

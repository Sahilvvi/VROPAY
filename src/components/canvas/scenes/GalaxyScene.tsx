"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { getGlowTexture } from "@/lib/textures";

/**
 * Section B — Networking · The Galaxy of Souls.
 * Every person is a glowing orb; relationships become constellations;
 * mentors burn as giant stars; a slow nebula breathes behind them all.
 */
export default function GalaxyScene() {
  const souls = useRef<THREE.InstancedMesh>(null);
  const shell = useRef<THREE.Group>(null);
  const mentorGroup = useRef<THREE.Group>(null);

  const { positions, connections, tints } = useMemo(() => {
    const count = 170;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < count; i++) {
      const v = new THREE.Vector3().randomDirection();
      v.multiplyScalar(4.5 + Math.random() * 4.5);
      v.y *= 0.7;
      pts.push(v);
    }
    const lines: number[] = [];
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        if (pts[i].distanceTo(pts[j]) < 2.6) {
          lines.push(...pts[i].toArray(), ...pts[j].toArray());
        }
      }
    }
    // souls: seekers (ice blue), creators (gold), nimits (white)
    const palette = [new THREE.Color("#8fd8ff"), new THREE.Color("#ffd98e"), new THREE.Color("#ffffff")];
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const c = palette[i % 5 === 0 ? 1 : i % 11 === 0 ? 2 : 0];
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

  // nebula backdrop — a soft breathing cloud of color
  const { nebulaGeometry, nebulaMaterial } = useMemo(() => {
    const count = 700;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const r = 9 + Math.random() * 9;
      const a = Math.random() * Math.PI * 2;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 9;
      pos[i * 3 + 2] = Math.sin(a) * r - 4;
      seeds[i] = Math.random();
    }
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    const mat = new THREE.ShaderMaterial({
      vertexShader: /* glsl */ `
        attribute float aSeed;
        uniform float uTime;
        varying float vA;
        void main() {
          vec3 p = position;
          p.x += sin(uTime * 0.1 + aSeed * 20.0) * 1.6;
          p.y += cos(uTime * 0.08 + aSeed * 30.0) * 1.2;
          vA = 0.4 + 0.6 * sin(uTime * 0.4 + aSeed * 60.0);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = (10.0 + aSeed * 16.0) * (110.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vA;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float alpha = smoothstep(0.5, 0.0, d);
          gl_FragColor = vec4(0.42, 0.4, 0.95, alpha * vA * 0.05);
        }
      `,
      uniforms: { uTime: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { nebulaGeometry: geo, nebulaMaterial: mat };
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const starMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: getGlowTexture(),
        color: "#cfeaff",
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  const mentors: [number, number, number][] = useMemo(
    () => [
      [7.5, 3.5, -3],
      [-8, -1, -5],
      [2, 6.5, -7],
    ],
    []
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    nebulaMaterial.uniforms.uTime.value = t;
    if (souls.current) {
      positions.forEach((p, i) => {
        const breathe = 1 + 0.35 * Math.sin(t * 1.3 + i * 2.3);
        dummy.position.copy(p);
        dummy.position.y += Math.sin(t * 0.6 + i) * 0.2;
        dummy.scale.setScalar(0.09 * breathe);
        dummy.updateMatrix();
        souls.current!.setMatrixAt(i, dummy.matrix);
      });
      souls.current.instanceMatrix.needsUpdate = true;
    }
    if (shell.current) shell.current.rotation.y = t * 0.05;
    if (mentorGroup.current) {
      mentorGroup.current.children.forEach((m, i) => {
        m.scale.setScalar(1 + Math.sin(t * 0.9 + i * 2.1) * 0.12);
      });
    }
  });

  const instancedGeometry = useMemo(() => new THREE.SphereGeometry(1, 10, 10), []);

  return (
    <group>
      <points geometry={nebulaGeometry} material={nebulaMaterial} frustumCulled={false} />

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
            color="#6a9fd8"
            transparent
            opacity={0.25}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </lineSegments>
      </group>

      {/* mentors — the giant stars */}
      <group ref={mentorGroup}>
        {mentors.map((p, i) => (
          <group key={i} position={p}>
            <mesh>
              <sphereGeometry args={[0.32, 16, 16]} />
              <meshBasicMaterial color="#fff6d8" toneMapped={false} />
            </mesh>
            <sprite material={starMat} scale={[3.2, 3.2, 1]} />
          </group>
        ))}
      </group>

      <pointLight color="#8fd8ff" intensity={16} distance={32} decay={2} />
    </group>
  );
}

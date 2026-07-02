"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { getGlowTexture } from "@/lib/textures";
import { useApp } from "@/lib/store";
import { chapterLocal } from "@/lib/chapters";

/**
 * Chapter VIII — The Invitation.
 * The guardian has become pure light. Rings of radiance breathe
 * outward around the point of transformation while stardust spirals
 * home. Beneath it, the call: Begin Your Journey.
 */
export default function FinaleScene() {
  const glowA = useRef<THREE.Sprite>(null);
  const glowB = useRef<THREE.Sprite>(null);
  const rings = useRef<THREE.Group>(null);

  const glowMatA = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: getGlowTexture(),
        color: "#ffe9b0",
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );
  const glowMatB = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: getGlowTexture(),
        color: "#b9a6ff",
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  const spiral = useMemo(() => {
    const count = 900;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const r = 2 + Math.random() * 12;
      const a = Math.random() * Math.PI * 2;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 8;
      pos[i * 3 + 2] = Math.sin(a) * r;
      seeds[i] = Math.random();
    }
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    return geo;
  }, []);

  const spiralMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: /* glsl */ `
          attribute float aSeed;
          uniform float uTime;
          varying float vA;
          void main() {
            vec3 p = position;
            float pull = mod(uTime * 0.06 + aSeed, 1.0);
            float ang = pull * 9.0 + aSeed * 6.2831;
            float r = length(p.xz) * (1.0 - pull * 0.85);
            p.x = cos(ang) * r;
            p.z = sin(ang) * r;
            p.y *= (1.0 - pull * 0.8);
            vA = sin(pull * 3.1415);
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_PointSize = (1.2 + aSeed * 1.6) * (130.0 / -mv.z);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: /* glsl */ `
          varying float vA;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float alpha = smoothstep(0.5, 0.06, d);
            gl_FragColor = vec4(1.0, 0.93, 0.75, alpha * vA * 0.8);
          }
        `,
        uniforms: { uTime: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const smooth = useApp.getState().smooth;
    const arrive = THREE.MathUtils.smoothstep(chapterLocal(smooth, 7), 0.2, 0.9);

    spiralMat.uniforms.uTime.value = t;

    if (glowA.current) glowA.current.scale.setScalar(2 + arrive * 2 + Math.sin(t * 1.1) * 0.3);
    if (glowB.current) glowB.current.scale.setScalar(4.5 + arrive * 3 + Math.sin(t * 0.7) * 0.6);

    if (rings.current) {
      rings.current.children.forEach((ring, i) => {
        const cycle = (t * 0.12 + i / 3) % 1;
        const s = 1 + cycle * 11;
        ring.scale.setScalar(s);
        const m = (ring as THREE.Mesh).material as THREE.MeshBasicMaterial;
        m.opacity = (1 - cycle) * 0.35 * (0.35 + arrive * 0.65);
      });
    }
  });

  return (
    <group>
      <sprite ref={glowA} material={glowMatA} />
      <sprite ref={glowB} material={glowMatB} />

      <group ref={rings}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[Math.PI / 2.4, 0, 0]}>
            <torusGeometry args={[1, 0.015, 8, 96]} />
            <meshBasicMaterial
              color="#ffe9b0"
              transparent
              opacity={0.3}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>

      <points geometry={spiral} material={spiralMat} frustumCulled={false} />
      <pointLight color="#ffe9b0" intensity={22} distance={50} decay={2} />
    </group>
  );
}

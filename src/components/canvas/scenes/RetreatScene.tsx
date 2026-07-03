"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { getGlowTexture } from "@/lib/textures";
import { useApp } from "@/lib/store";
import { chapterLocal, CHAPTER_COUNT } from "@/lib/chapters";
import Fireflies from "../Fireflies";

const RIVER_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RIVER_FRAG = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    // calm water: layered soft ripples drifting toward the dawn
    float w1 = sin(vUv.y * 9.0 - uTime * 0.9 + sin(vUv.x * 6.0) * 0.8);
    float w2 = sin(vUv.y * 15.0 - uTime * 1.4 + vUv.x * 4.0);
    float ripple = 0.5 + 0.25 * w1 + 0.15 * w2;
    float shore = smoothstep(0.0, 0.22, vUv.x) * smoothstep(1.0, 0.78, vUv.x);
    vec3 deep = vec3(0.04, 0.10, 0.18);
    vec3 glint = vec3(0.45, 0.58, 0.78);
    float sunpath = exp(-pow((vUv.x - 0.5) * 3.4, 2.0)) * smoothstep(0.15, 1.0, vUv.y);
    vec3 col = mix(deep, glint, ripple * 0.28) + vec3(1.0, 0.5, 0.24) * sunpath * (0.35 + ripple * 0.3);
    gl_FragColor = vec4(col, shore * 0.8);
  }
`;

/** A snow-capped peak on the horizon. */
function Mountain({ position, scale }: { position: [number, number, number]; scale: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh>
        <coneGeometry args={[3.2, 6, 6]} />
        <meshStandardMaterial color="#22355e" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 2.1, 0]}>
        <coneGeometry args={[1.25, 1.9, 6]} />
        <meshStandardMaterial color="#e8eef8" emissive="#5a688a" emissiveIntensity={0.35} roughness={0.8} flatShading />
      </mesh>
    </group>
  );
}

/** A tiered temple silhouette against the dawn. */
function Temple({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[3.2, 1, 3.2]} />
        <meshStandardMaterial color="#1a1220" roughness={1} />
      </mesh>
      <mesh position={[0, 1.4, 0]}>
        <boxGeometry args={[2.2, 0.9, 2.2]} />
        <meshStandardMaterial color="#211628" roughness={1} />
      </mesh>
      <mesh position={[0, 2.6, 0]}>
        <coneGeometry args={[1.5, 1.7, 4]} />
        <meshStandardMaterial color="#2a1b33" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 3.65, 0]}>
        <sphereGeometry args={[0.14, 12, 12]} />
        <meshBasicMaterial color="#ffcf8e" toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.45, 1.62]}>
        <planeGeometry args={[0.5, 0.8]} />
        <meshBasicMaterial color="#ffb45e" toneMapped={false} />
      </mesh>
    </group>
  );
}

/**
 * Section H — Living Retreat · The Journey to Enlightenment.
 * Snow peaks, a river of dawn-light, a temple above the mist — and,
 * as the traveller arrives, the guardian's transformation: rings of
 * radiance, spiralling stardust, pure light. Then the invitation.
 */
export default function RetreatScene() {
  const sun = useRef<THREE.Sprite>(null);
  const glowA = useRef<THREE.Sprite>(null);
  const glowB = useRef<THREE.Sprite>(null);
  const rings = useRef<THREE.Group>(null);
  const LAST = CHAPTER_COUNT - 1;

  const riverMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: RIVER_VERT,
        fragmentShader: RIVER_FRAG,
        uniforms: { uTime: { value: 0 } },
        transparent: true,
        depthWrite: false,
      }),
    []
  );

  const sunMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: getGlowTexture(),
        color: "#ff9e5e",
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  const glowMatA = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: getGlowTexture(),
        color: "#fff3d2",
        transparent: true,
        opacity: 0.6,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );
  const glowMatB = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: getGlowTexture(),
        color: "#ffd9a8",
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  const spiral = useMemo(() => {
    const count = 800;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const r = 2 + Math.random() * 10;
      const a = Math.random() * Math.PI * 2;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 7;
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
          uniform float uArrive;
          varying float vA;
          void main() {
            vec3 p = position;
            float pull = mod(uTime * 0.06 + aSeed, 1.0);
            float ang = pull * 9.0 + aSeed * 6.2831;
            float r = length(p.xz) * (1.0 - pull * 0.85);
            p.x = cos(ang) * r;
            p.z = sin(ang) * r;
            p.y *= (1.0 - pull * 0.8);
            vA = sin(pull * 3.1415) * uArrive;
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
        uniforms: { uTime: { value: 0 }, uArrive: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  const trees = useMemo(() => {
    const out: { pos: [number, number, number]; s: number }[] = [];
    for (let i = 0; i < 38; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (3.5 + Math.random() * 8);
      const z = -8 + Math.random() * 20;
      out.push({ pos: [x, 0, z], s: 0.7 + Math.random() * 1.6 });
    }
    return out;
  }, []);

  const treeDummy = useMemo(() => new THREE.Object3D(), []);
  const treeRef = useRef<THREE.InstancedMesh>(null);
  const placed = useRef(false);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const smooth = useApp.getState().smooth;
    const arrive = THREE.MathUtils.smoothstep(chapterLocal(smooth, LAST), 0.25, 0.9);

    riverMat.uniforms.uTime.value = t;
    spiralMat.uniforms.uTime.value = t;
    spiralMat.uniforms.uArrive.value = arrive;

    if (sun.current) sun.current.scale.setScalar(10 + Math.sin(t * 0.5) * 0.5);
    if (glowA.current) glowA.current.scale.setScalar((1.5 + arrive * 2.5) * (1 + Math.sin(t * 1.1) * 0.08));
    if (glowB.current) glowB.current.scale.setScalar((3.5 + arrive * 4) * (1 + Math.sin(t * 0.7) * 0.06));

    if (rings.current) {
      rings.current.children.forEach((ring, i) => {
        const cycle = (t * 0.12 + i / 3) % 1;
        ring.scale.setScalar(1 + cycle * 9);
        const m = (ring as THREE.Mesh).material as THREE.MeshBasicMaterial;
        m.opacity = (1 - cycle) * 0.3 * arrive;
      });
    }

    if (treeRef.current && !placed.current) {
      trees.forEach((tr, i) => {
        treeDummy.position.set(tr.pos[0], tr.s * 1.1 - 4.9, tr.pos[2]);
        treeDummy.scale.set(tr.s, tr.s * 2.2, tr.s);
        treeDummy.rotation.y = i;
        treeDummy.updateMatrix();
        treeRef.current!.setMatrixAt(i, treeDummy.matrix);
      });
      treeRef.current.instanceMatrix.needsUpdate = true;
      placed.current = true;
    }
  });

  return (
    <group>
      {/* ——— the valley, below the point of transformation ——— */}
      <group position={[0, -3.5, 0]}>
        <mesh position={[0, -1.55, 0]}>
          <cylinderGeometry args={[16, 14, 0.5, 30]} />
          <meshStandardMaterial color="#1c2440" roughness={1} flatShading />
        </mesh>

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.28, 0]} material={riverMat}>
          <planeGeometry args={[4.4, 30, 1, 1]} />
        </mesh>

        <instancedMesh ref={treeRef} args={[undefined, undefined, trees.length]}>
          <coneGeometry args={[0.85, 2, 7]} />
          <meshStandardMaterial color="#101c2a" roughness={1} flatShading />
        </instancedMesh>

        <Temple position={[-4.6, -1.3, -6]} />

        {/* snow peaks on the horizon */}
        <Mountain position={[-11, 0.5, -13]} scale={1.4} />
        <Mountain position={[10, 0.2, -14]} scale={1.7} />
        <Mountain position={[2, 0, -17]} scale={2.2} />
        <Mountain position={[-5, -0.2, -16]} scale={1.2} />

        {/* rising sun + god rays */}
        <sprite ref={sun} material={sunMat} position={[0, 2.2, -14]} />
        <mesh position={[0, 2, -13]} rotation={[Math.PI / 2.35, 0, 0]}>
          <coneGeometry args={[7, 16, 24, 1, true]} />
          <meshBasicMaterial
            color="#ff9e5e"
            transparent
            opacity={0.05}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>

        <Fireflies count={70} color="#ffd9a0" area={[20, 6, 20]} size={1.3} speed={0.5} position={[0, 1, 0]} />
        <directionalLight position={[0, 4, -12]} color="#ff9e6b" intensity={2.4} />
        <pointLight position={[0, 3, -10]} color="#ff9e5e" intensity={26} distance={40} decay={2} />
      </group>

      {/* ——— the transformation — where the guardian becomes light ——— */}
      <group>
        <sprite ref={glowA} material={glowMatA} />
        <sprite ref={glowB} material={glowMatB} />
        <group ref={rings}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} rotation={[Math.PI / 2.4, 0, 0]}>
              <torusGeometry args={[1, 0.015, 8, 96]} />
              <meshBasicMaterial
                color="#fff3d2"
                transparent
                opacity={0}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>
          ))}
        </group>
        <points geometry={spiral} material={spiralMat} frustumCulled={false} />
        <pointLight color="#fff3d2" intensity={18} distance={40} decay={2} />
      </group>
    </group>
  );
}

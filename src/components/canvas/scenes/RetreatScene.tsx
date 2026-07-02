"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { getGlowTexture } from "@/lib/textures";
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
    // dawn reflection widening down the middle of the river
    float sunpath = exp(-pow((vUv.x - 0.5) * 3.4, 2.0)) * smoothstep(0.15, 1.0, vUv.y);
    vec3 col = mix(deep, glint, ripple * 0.28) + vec3(1.0, 0.5, 0.24) * sunpath * (0.35 + ripple * 0.3);
    gl_FragColor = vec4(col, shore * 0.8);
  }
`;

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
      {/* golden kalash at the peak */}
      <mesh position={[0, 3.65, 0]}>
        <sphereGeometry args={[0.14, 12, 12]} />
        <meshBasicMaterial color="#ffcf8e" toneMapped={false} />
      </mesh>
      {/* doorway light */}
      <mesh position={[0, 0.45, 1.62]}>
        <planeGeometry args={[0.5, 0.8]} />
        <meshBasicMaterial color="#ffb45e" toneMapped={false} />
      </mesh>
    </group>
  );
}

/**
 * Chapter VII — Living Retreat.
 * A forest valley at sunrise: a river of dawn-light, a temple on the
 * far bank, silhouetted pines and warm mist. Stillness made visible.
 */
export default function RetreatScene() {
  const sun = useRef<THREE.Sprite>(null);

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

  const trees = useMemo(() => {
    const out: { pos: [number, number, number]; s: number }[] = [];
    for (let i = 0; i < 42; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (3.5 + Math.random() * 8);
      const z = -10 + Math.random() * 22;
      out.push({ pos: [x, 0, z], s: 0.7 + Math.random() * 1.6 });
    }
    return out;
  }, []);

  const treeDummy = useMemo(() => new THREE.Object3D(), []);
  const treeRef = useRef<THREE.InstancedMesh>(null);
  const placed = useRef(false);

  useFrame(({ clock }) => {
    riverMat.uniforms.uTime.value = clock.elapsedTime;
    if (sun.current) {
      sun.current.scale.setScalar(10 + Math.sin(clock.elapsedTime * 0.5) * 0.5);
    }
    if (treeRef.current && !placed.current) {
      trees.forEach((tr, i) => {
        treeDummy.position.set(tr.pos[0], tr.s * 1.1 - 1.4, tr.pos[2]);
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
    <group position={[0, -2.5, 0]}>
      {/* valley floor */}
      <mesh position={[0, -1.55, 0]}>
        <cylinderGeometry args={[16, 14, 0.5, 30]} />
        <meshStandardMaterial color="#160f18" roughness={1} flatShading />
      </mesh>

      {/* the river, flowing toward the sunrise */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.28, 0]} material={riverMat}>
        <planeGeometry args={[4.4, 30, 1, 1]} />
      </mesh>

      {/* pine silhouettes */}
      <instancedMesh ref={treeRef} args={[undefined, undefined, trees.length]}>
        <coneGeometry args={[0.85, 2, 7]} />
        <meshStandardMaterial color="#0c1410" roughness={1} flatShading />
      </instancedMesh>

      <Temple position={[-4.6, -1.3, -6]} />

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

      <Fireflies count={80} color="#ffd9a0" area={[20, 6, 20]} size={1.3} speed={0.5} position={[0, 1, 0]} />
      <directionalLight position={[0, 4, -12]} color="#ff9e6b" intensity={2.4} />
      <pointLight position={[0, 3, -10]} color="#ff9e5e" intensity={26} distance={40} decay={2} />
    </group>
  );
}

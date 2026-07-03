"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { getGlowTexture } from "@/lib/textures";
import Fireflies from "../Fireflies";

/**
 * Section A — Community · The Living Forest of Consciousness.
 * A massive ancient tree whose branches are communities: light pulses
 * through the wood like a heartbeat, glowing fruits hang where people
 * gather, leaves fall, fireflies drift, and god-light pours through
 * the canopy.
 */

interface Branch {
  start: THREE.Vector3;
  end: THREE.Vector3;
  fruit: boolean;
}

function buildBranches(): Branch[] {
  const out: Branch[] = [];
  const top = new THREE.Vector3(0, 7.5, 0);
  const strands = 9;
  for (let i = 0; i < strands; i++) {
    const a = (i / strands) * Math.PI * 2 + 0.4;
    const r = 3.2 + (i % 3) * 1.3;
    const h = 6.4 + Math.sin(i * 2.7) * 1.6;
    const end = new THREE.Vector3(Math.cos(a) * r, h + 1.5, Math.sin(a) * r);
    out.push({ start: top.clone().setY(5.4), end, fruit: true });
    // secondary twig
    const twig = end
      .clone()
      .add(new THREE.Vector3(Math.cos(a + 0.9) * 1.4, 0.9, Math.sin(a + 0.9) * 1.4));
    out.push({ start: end, end: twig, fruit: i % 2 === 0 });
  }
  return out;
}

export default function ForestScene() {
  const branches = useMemo(buildBranches, []);
  const pulses = useRef<THREE.Points>(null);
  const fruits = useRef<THREE.InstancedMesh>(null);
  const canopy = useRef<THREE.Group>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // branch skeleton as glowing line segments — the neural network of the tree
  const branchGeometry = useMemo(() => {
    const pos: number[] = [];
    branches.forEach((b) => pos.push(...b.start.toArray(), ...b.end.toArray()));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos), 3));
    return geo;
  }, [branches]);

  // light pulses travelling along branches
  const { pulseGeometry, pulseMaterial } = useMemo(() => {
    const count = 240;
    const geo = new THREE.BufferGeometry();
    const posArr = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const starts = new Float32Array(count * 3);
    const ends = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const b = branches[i % branches.length];
      starts.set(b.start.toArray(), i * 3);
      ends.set(b.end.toArray(), i * 3);
      seeds[i] = Math.random();
    }
    geo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
    geo.setAttribute("aStart", new THREE.BufferAttribute(starts, 3));
    geo.setAttribute("aEnd", new THREE.BufferAttribute(ends, 3));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    const mat = new THREE.ShaderMaterial({
      vertexShader: /* glsl */ `
        attribute vec3 aStart;
        attribute vec3 aEnd;
        attribute float aSeed;
        uniform float uTime;
        varying float vA;
        void main() {
          float t = fract(uTime * (0.12 + aSeed * 0.15) + aSeed);
          vec3 p = mix(aStart, aEnd, t);
          vA = sin(t * 3.1415);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = (1.6 + aSeed) * (110.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vA;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float alpha = smoothstep(0.5, 0.08, d);
          gl_FragColor = vec4(1.0, 0.88, 0.55, alpha * vA * 0.9);
        }
      `,
      uniforms: { uTime: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { pulseGeometry: geo, pulseMaterial: mat };
  }, [branches]);

  const fruitBranches = useMemo(() => branches.filter((b) => b.fruit), [branches]);

  const glowMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: getGlowTexture(),
        color: "#ffe9ae",
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    pulseMaterial.uniforms.uTime.value = t;
    if (pulses.current) pulses.current.rotation.y = 0;
    if (canopy.current) canopy.current.rotation.y = Math.sin(t * 0.05) * 0.04;

    // community fruits breathe — each one a living gathering
    if (fruits.current) {
      fruitBranches.forEach((b, i) => {
        const s = 0.3 + 0.08 * Math.sin(t * 1.6 + i * 2.4);
        dummy.position.copy(b.end);
        dummy.position.y -= 0.35;
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        fruits.current!.setMatrixAt(i, dummy.matrix);
      });
      fruits.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group position={[0, -3, 0]}>
      {/* forest floor */}
      <mesh position={[0, -0.6, 0]}>
        <cylinderGeometry args={[15, 13, 1, 30]} />
        <meshStandardMaterial color="#1e5a3c" emissive="#0e3623" emissiveIntensity={0.5} roughness={1} flatShading />
      </mesh>

      {/* the great trunk */}
      <mesh position={[0, 3, 0]}>
        <cylinderGeometry args={[0.75, 1.9, 6.6, 9]} />
        <meshStandardMaterial color="#5e4430" emissive="#2e2014" emissiveIntensity={0.4} roughness={0.95} flatShading />
      </mesh>
      {/* roots reaching outward */}
      {[0, 1, 2, 3, 4].map((k) => {
        const a = (k / 5) * Math.PI * 2 + 0.3;
        return (
          <mesh
            key={k}
            position={[Math.cos(a) * 1.9, 0.15, Math.sin(a) * 1.9]}
            rotation={[Math.PI / 2.4, -a, 0]}
          >
            <coneGeometry args={[0.45, 2.4, 5]} />
            <meshStandardMaterial color="#33241a" roughness={1} flatShading />
          </mesh>
        );
      })}

      {/* canopy — clouds of leaves, lit from within */}
      <group ref={canopy}>
        {[
          [0, 9.4, 0, 4.2],
          [3.4, 8.2, 1.8, 2.8],
          [-3.2, 8.6, -1.2, 3.0],
          [1.2, 8.0, -3.2, 2.5],
          [-1.8, 8.4, 2.8, 2.6],
        ].map(([x, y, z, s], i) => (
          <mesh key={i} position={[x, y, z]}>
            <icosahedronGeometry args={[s, 1]} />
            <meshStandardMaterial
              color="#3a9a62"
              emissive="#1d6a3c"
              emissiveIntensity={0.8}
              roughness={0.85}
              flatShading
            />
          </mesh>
        ))}
        {/* the tree's inner light */}
        <sprite material={glowMat} position={[0, 8.6, 0]} scale={[9, 9, 1]} />
      </group>

      {/* branches as light + pulses */}
      <lineSegments geometry={branchGeometry}>
        <lineBasicMaterial
          color="#ffcf8e"
          transparent
          opacity={0.35}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </lineSegments>
      <points ref={pulses} geometry={pulseGeometry} material={pulseMaterial} frustumCulled={false} />

      {/* community fruits */}
      <instancedMesh ref={fruits} args={[undefined, undefined, fruitBranches.length]}>
        <sphereGeometry args={[1, 12, 12]} />
        <meshBasicMaterial color="#ffd98e" toneMapped={false} />
      </instancedMesh>

      {/* god-light through the canopy */}
      <mesh position={[2, 9, -1]} rotation={[0, 0, -0.35]}>
        <coneGeometry args={[4.5, 16, 20, 1, true]} />
        <meshBasicMaterial
          color="#fff3c4"
          transparent
          opacity={0.05}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* life in the air: fireflies, falling leaves, golden dust */}
      <Fireflies count={120} color="#d8ffa8" area={[18, 8, 18]} size={1.4} speed={0.8} position={[0, 4, 0]} />
      <Fireflies count={70} color="#8fd06a" area={[14, 10, 14]} size={1.8} speed={0.4} rise={-0.35} position={[0, 6, 0]} />
      <Fireflies count={50} color="#ffe08a" area={[10, 12, 10]} size={1.2} speed={0.3} rise={0.25} position={[0, 6, 0]} />

      <pointLight position={[0, 8.5, 0]} color="#ffe9ae" intensity={26} distance={30} decay={2} />
      <directionalLight position={[6, 12, 4]} color="#eaffd0" intensity={1.6} />
    </group>
  );
}

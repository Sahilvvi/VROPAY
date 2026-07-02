"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

/**
 * Chapter II — Modern Science meets Ancient Wisdom.
 * A living neural constellation (the brain) interwoven with rotating
 * sacred geometry (the spirit) — two languages describing one reality.
 */
export default function ScienceScene() {
  const neurons = useRef<THREE.InstancedMesh>(null);
  const sacred = useRef<THREE.Group>(null);
  const flower = useRef<THREE.Group>(null);

  const { nodePositions, linePositions } = useMemo(() => {
    const nodeCount = 110;
    const nodes: THREE.Vector3[] = [];
    for (let i = 0; i < nodeCount; i++) {
      const v = new THREE.Vector3(
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2
      );
      // hollow-ish shell: push points toward a shell radius 4..8
      v.normalize().multiplyScalar(4 + Math.random() * 4);
      nodes.push(v);
    }
    const lines: number[] = [];
    for (let i = 0; i < nodeCount; i++) {
      for (let j = i + 1; j < nodeCount; j++) {
        if (nodes[i].distanceTo(nodes[j]) < 3.1) {
          lines.push(...nodes[i].toArray(), ...nodes[j].toArray());
        }
      }
    }
    return { nodePositions: nodes, linePositions: new Float32Array(lines) };
  }, []);

  const lineGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(linePositions, 3));
    return geo;
  }, [linePositions]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (neurons.current) {
      nodePositions.forEach((p, i) => {
        const pulse = 0.7 + 0.5 * Math.sin(t * 1.8 + i * 1.7);
        dummy.position.copy(p);
        dummy.scale.setScalar(0.09 * pulse + 0.05);
        dummy.updateMatrix();
        neurons.current!.setMatrixAt(i, dummy.matrix);
      });
      neurons.current.instanceMatrix.needsUpdate = true;
      neurons.current.rotation.y = t * 0.04;
    }
    if (sacred.current) {
      sacred.current.rotation.y = t * 0.12;
      sacred.current.rotation.x = Math.sin(t * 0.1) * 0.2;
    }
    if (flower.current) {
      flower.current.rotation.z = t * 0.06;
    }
  });

  const flowerCircles = useMemo(() => {
    // flower of life — a center ring and six around it
    const out: [number, number][] = [[0, 0]];
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      out.push([Math.cos(a) * 1.1, Math.sin(a) * 1.1]);
    }
    return out;
  }, []);

  return (
    <group>
      {/* neural constellation */}
      <group rotation={[0.2, 0, 0]}>
        <instancedMesh ref={neurons} args={[undefined, undefined, nodePositions.length]}>
          <sphereGeometry args={[1, 10, 10]} />
          <meshBasicMaterial color="#b9a6ff" toneMapped={false} />
        </instancedMesh>
        <lineSegments geometry={lineGeometry}>
          <lineBasicMaterial
            color="#6f5bd6"
            transparent
            opacity={0.28}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </lineSegments>
      </group>

      {/* sacred geometry heart */}
      <group ref={sacred}>
        <mesh>
          <icosahedronGeometry args={[2.5, 0]} />
          <meshBasicMaterial color="#ffd27a" wireframe transparent opacity={0.5} toneMapped={false} />
        </mesh>
        <mesh rotation={[0.6, 0.4, 0]}>
          <octahedronGeometry args={[1.5, 0]} />
          <meshBasicMaterial color="#8f7bff" wireframe transparent opacity={0.65} toneMapped={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.55, 24, 24]} />
          <meshBasicMaterial color="#ffe8bb" toneMapped={false} />
        </mesh>
      </group>

      {/* flower of life */}
      <group ref={flower} position={[0, 0, -3]} >
        {flowerCircles.map(([x, y], i) => (
          <mesh key={i} position={[x, y, 0]}>
            <torusGeometry args={[1.1, 0.012, 8, 64]} />
            <meshBasicMaterial
              color="#ffcf8e"
              transparent
              opacity={0.4}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>

      <pointLight color="#8f7bff" intensity={16} distance={34} decay={2} />
    </group>
  );
}

"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

const VERT = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  void main() {
    vUv = uv;
    vec3 p = position;
    // the curtain sways like silk in a solar wind
    p.y += sin(uv.x * 6.2831 + uTime * 0.25) * 3.0;
    p.z += sin(uv.x * 3.1415 + uTime * 0.18) * 2.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec2 vUv;
  void main() {
    // flowing bands of light
    float band = sin(vUv.x * 9.0 + uTime * 0.3 + sin(vUv.y * 4.0 + uTime * 0.22) * 1.4);
    float rays = 0.5 + 0.5 * sin(vUv.x * 40.0 + uTime * 0.12);
    float edge = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.55, vUv.y)
               * smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.92, vUv.x);
    float a = edge * (0.35 + 0.3 * band) * (0.6 + 0.4 * rays) * 0.35;
    vec3 col = mix(uColorA, uColorB, vUv.x + 0.2 * band);
    gl_FragColor = vec4(col, a);
  }
`;

interface CurtainProps {
  position: [number, number, number];
  rotation: [number, number, number];
  size: [number, number];
  colorA: string;
  colorB: string;
  speed?: number;
}

function Curtain({ position, rotation, size, colorA, colorB, speed = 1 }: CurtainProps) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        uniforms: {
          uTime: { value: 0 },
          uColorA: { value: new THREE.Color(colorA) },
          uColorB: { value: new THREE.Color(colorB) },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useFrame(({ clock }) => {
    material.uniforms.uTime.value = clock.elapsedTime * speed;
  });

  return (
    <mesh position={position} rotation={rotation} material={material} frustumCulled={false}>
      <planeGeometry args={[size[0], size[1], 48, 1]} />
    </mesh>
  );
}

/**
 * Aurora curtains spanning the whole journey — vast, slow sheets of
 * color high above the flight path that make the sky feel alive and
 * stitch the eight worlds into one heaven.
 */
export default function Aurora() {
  return (
    <group>
      <Curtain
        position={[-30, 42, -90]}
        rotation={[0.35, 0.4, -0.08]}
        size={[200, 26]}
        colorA="#7dfce6"
        colorB="#c9b8ff"
        speed={0.9}
      />
      <Curtain
        position={[35, 48, -200]}
        rotation={[0.3, -0.5, 0.1]}
        size={[220, 30]}
        colorA="#ffd27a"
        colorB="#ff9e9e"
        speed={0.7}
      />
      <Curtain
        position={[0, 52, -305]}
        rotation={[0.4, 0.1, 0]}
        size={[180, 24]}
        colorA="#b4ffd2"
        colorB="#ffd9a8"
        speed={1.1}
      />
    </group>
  );
}

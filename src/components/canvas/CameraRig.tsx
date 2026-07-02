"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useApp } from "@/lib/store";
import { cameraCurve, lookCurve, progressToParam } from "@/lib/path";

const _pos = new THREE.Vector3();
const _look = new THREE.Vector3();
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();

/**
 * Cinematic camera: dollies along the flight curve, gaze pulled along
 * the anchor curve with a slight lead, breathing sway and pointer
 * parallax layered on top. Progress is critically damped here — this
 * is the single writer of `smooth` in the store.
 */
export default function CameraRig() {
  const smoothRef = useRef(0);

  useFrame(({ camera, clock }, delta) => {
    const { progress, pointer, setSmooth } = useApp.getState();

    // critically-damped chase of the raw scroll value
    const lambda = 3.2;
    smoothRef.current = THREE.MathUtils.damp(smoothRef.current, progress, lambda, delta);
    setSmooth(smoothRef.current);

    const u = progressToParam(smoothRef.current);
    cameraCurve.getPoint(u, _pos);
    lookCurve.getPoint(Math.min(1, u + 0.015), _look);

    const t = clock.elapsedTime;

    // breathing — the world is alive even when the user is still
    _pos.x += Math.sin(t * 0.23) * 0.35;
    _pos.y += Math.sin(t * 0.31) * 0.25;

    // pointer parallax
    _pos.x += pointer.x * 0.9;
    _pos.y += -pointer.y * 0.6;

    camera.position.lerp(_pos, 1 - Math.exp(-6 * delta));

    _m.lookAt(camera.position, _look, camera.up);
    _q.setFromRotationMatrix(_m);
    camera.quaternion.slerp(_q, 1 - Math.exp(-4.5 * delta));
  });

  return null;
}

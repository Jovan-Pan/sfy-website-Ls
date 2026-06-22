"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface GoldenParticlesProps {
  count?: number;
  spread?: number;
  mouseX?: number;
  mouseY?: number;
}

export default function GoldenParticles({
  count = 120,
  spread = 5,
  mouseX = 0,
  mouseY = 0,
}: GoldenParticlesProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, sizes, speeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const siz = new Float32Array(count);
    const spd = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * spread * 2; // x
      pos[i * 3 + 1] = (Math.random() - 0.5) * spread * 1.5; // y
      pos[i * 3 + 2] = (Math.random() - 0.5) * spread; // z
      siz[i] = Math.random() * 0.04 + 0.01;
      spd[i] = Math.random() * 0.5 + 0.3;
    }

    return { positions: pos, sizes: siz, speeds: spd };
  }, [count, spread]);

  const goldColor = useMemo(() => new THREE.Color("#C9A84C"), []);
  const redColor = useMemo(() => new THREE.Color("#C3272B"), []);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const t = state.clock.elapsedTime;
    const posArray = pointsRef.current.geometry.attributes.position.array as Float32Array;

    for (let i = 0; i < count; i++) {
      // Gentle float upward and drift
      posArray[i * 3 + 1] += speeds[i] * 0.003;
      posArray[i * 3] += Math.sin(t * 0.5 + i) * 0.001;

      // Reset particles that go too high
      if (posArray[i * 3 + 1] > spread) {
        posArray[i * 3 + 1] = -spread;
      }
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true;

    // Subtle rotation following mouse
    pointsRef.current.rotation.y = mouseX * 0.1;
    pointsRef.current.rotation.x = mouseY * 0.05;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
          count={count}
        />
        <bufferAttribute
          attach="attributes-size"
          args={[sizes, 1]}
          count={count}
        />
      </bufferGeometry>
      <pointsMaterial
        color={goldColor}
        size={0.05}
        transparent
        opacity={0.6}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/* Secondary red particles for accent */
export function RedAccentParticles({ count = 40, spread = 4 }: { count?: number; spread?: number }) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * spread * 2;
      pos[i * 3 + 1] = (Math.random() - 0.5) * spread;
      pos[i * 3 + 2] = (Math.random() - 0.5) * spread * 0.5;
    }
    return pos;
  }, [count, spread]);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const t = state.clock.elapsedTime;
    pointsRef.current.rotation.y = t * 0.02;
    pointsRef.current.rotation.z = Math.sin(t * 0.1) * 0.05;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
          count={count}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#C3272B"
        size={0.03}
        transparent
        opacity={0.35}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

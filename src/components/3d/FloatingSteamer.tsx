"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface FloatingSteamerProps {
  position: [number, number, number];
  scale?: number;
  speed?: number;
  rotationAxis?: "x" | "y" | "z";
  mouseX?: number;
  mouseY?: number;
}

export default function FloatingSteamer({
  position,
  scale = 1,
  speed = 1,
  rotationAxis = "y",
  mouseX = 0,
  mouseY = 0,
}: FloatingSteamerProps) {
  const meshRef = useRef<THREE.Group>(null);
  const initialY = position[1];
  const offset = useMemo(() => Math.random() * Math.PI * 2, []);

  // Bamboo steamer colors
  const bambooColor = useMemo(() => new THREE.Color("#8B6914"), []);
  const bambooDarkColor = useMemo(() => new THREE.Color("#5C4033"), []);
  const rimColor = useMemo(() => new THREE.Color("#C9A84C"), []);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime * speed;

    // Float up and down
    meshRef.current.position.y = initialY + Math.sin(t + offset) * 0.3;

    // Slow rotation
    if (rotationAxis === "y") {
      meshRef.current.rotation.y += 0.003 * speed;
    } else {
      meshRef.current.rotation.x += 0.002 * speed;
    }

    // Mouse parallax - subtle movement following mouse
    meshRef.current.position.x = position[0] + mouseX * 0.15;
    meshRef.current.position.z = position[2] + mouseY * 0.1;
  });

  return (
    <group ref={meshRef} position={position} scale={scale}>
      {/* Bottom steamer tier */}
      <mesh position={[0, -0.15, 0]}>
        <cylinderGeometry args={[0.5, 0.52, 0.25, 32]} />
        <meshStandardMaterial color={bambooColor} roughness={0.7} metalness={0.05} />
      </mesh>

      {/* Bottom rim */}
      <mesh position={[0, -0.02, 0]}>
        <torusGeometry args={[0.51, 0.025, 8, 32]} />
        <meshStandardMaterial color={rimColor} roughness={0.4} metalness={0.3} />
      </mesh>

      {/* Middle steamer tier */}
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.48, 0.5, 0.25, 32]} />
        <meshStandardMaterial color={bambooDarkColor} roughness={0.75} metalness={0.05} />
      </mesh>

      {/* Middle rim */}
      <mesh position={[0, 0.28, 0]}>
        <torusGeometry args={[0.49, 0.025, 8, 32]} />
        <meshStandardMaterial color={rimColor} roughness={0.4} metalness={0.3} />
      </mesh>

      {/* Top lid - slightly dome shaped */}
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.47, 0.49, 0.12, 32]} />
        <meshStandardMaterial color={bambooColor} roughness={0.65} metalness={0.05} />
      </mesh>

      {/* Lid dome knob */}
      <mesh position={[0, 0.48, 0]}>
        <sphereGeometry args={[0.06, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={rimColor} roughness={0.3} metalness={0.4} />
      </mesh>

      {/* Steam particles (small white spheres floating up) */}
      {[0, 1, 2, 3].map((i) => (
        <SteamParticle key={i} index={i} offset={offset + i * 0.8} />
      ))}
    </group>
  );
}

function SteamParticle({ index, offset }: { index: number; offset: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const xPos = useMemo(() => (index - 1.5) * 0.15, [index]);

  useFrame((state) => {
    if (!ref.current) return;
    const t = (state.clock.elapsedTime + offset) % 2.5;
    ref.current.position.y = 0.55 + t * 0.4;
    ref.current.position.x = xPos + Math.sin(t * 2 + offset) * 0.05;
    const opacity = Math.max(0, 1 - t / 2.5);
    (ref.current.material as THREE.MeshStandardMaterial).opacity = opacity * 0.4;
    ref.current.scale.setScalar(1 + t * 0.3);
  });

  return (
    <mesh ref={ref} position={[xPos, 0.55, 0]}>
      <sphereGeometry args={[0.03, 8, 8]} />
      <meshStandardMaterial color="#FFFFFF" transparent opacity={0.3} depthWrite={false} />
    </mesh>
  );
}

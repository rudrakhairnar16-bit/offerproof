"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial } from "@react-three/drei";
import * as THREE from "three";
import type { Group, Mesh } from "three";
import type { Signal } from "@/engine/signals";

interface Scene3DProps {
  progress: React.RefObject<number>;
  signals: Signal[];
}

function ForensicGyro({
  progress,
  riskRatio,
}: {
  progress: React.RefObject<number>;
  riskRatio: number;
}) {
  const rootRef = useRef<Group>(null);
  const coreRef = useRef<Mesh>(null);
  const outerRingRef = useRef<Mesh>(null);
  const innerRingRef = useRef<Mesh>(null);

  useFrame((state, delta) => {
    const p = progress.current ?? 0;
    const t = state.clock.elapsedTime;

    if (rootRef.current) {
      const targetX = state.pointer.y * 0.22 + p * 0.35;
      const targetY = state.pointer.x * 0.32;
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetX, 0.06);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetY, 0.06);
    }

    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.32;
      coreRef.current.rotation.z = Math.sin(t * 0.6) * 0.14;
      const pulse = 1 + Math.sin(t * 2.1) * 0.025;
      coreRef.current.scale.setScalar(pulse);
    }

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z -= delta * 0.24;
      outerRingRef.current.rotation.x = Math.PI / 2.6 + Math.sin(t * 0.4) * 0.12 + p * 0.4;
    }

    if (innerRingRef.current) {
      innerRingRef.current.rotation.z += delta * 0.35;
      innerRingRef.current.rotation.y = Math.PI / 3 + Math.cos(t * 0.5) * 0.15;
    }
  });

  const coreColor = riskRatio > 0.5 ? "#dc2626" : riskRatio > 0.15 ? "#d97706" : "#5266eb";
  const ringAccent = riskRatio > 0.5 ? "#ef4444" : "#5266eb";

  return (
    <group ref={rootRef}>
      <Float speed={1.5} rotationIntensity={0.18} floatIntensity={0.32}>
        {/* Inner crystalline verification core */}
        <mesh ref={coreRef}>
          <dodecahedronGeometry args={[0.92, 0]} />
          <MeshDistortMaterial
            color={coreColor}
            emissive={coreColor}
            emissiveIntensity={0.16}
            roughness={0.16}
            metalness={0.45}
            distort={0.1}
            speed={1.6}
          />
        </mesh>

        {/* Precision icosahedral containment lattice */}
        <mesh scale={1.38}>
          <icosahedronGeometry args={[0.92, 1]} />
          <meshBasicMaterial color="#1c1917" wireframe transparent opacity={0.11} />
        </mesh>
      </Float>

      {/* Primary gyroscopic ring */}
      <mesh ref={outerRingRef}>
        <torusGeometry args={[1.72, 0.022, 16, 110]} />
        <meshStandardMaterial
          color={ringAccent}
          emissive={ringAccent}
          emissiveIntensity={0.2}
          roughness={0.25}
          metalness={0.6}
        />
      </mesh>

      {/* Counter-rotating secondary calibration ring */}
      <mesh ref={innerRingRef}>
        <torusGeometry args={[1.46, 0.014, 16, 96]} />
        <meshBasicMaterial color="#57534e" transparent opacity={0.32} />
      </mesh>
    </group>
  );
}

function EvidenceSatellites({ signals }: { signals: Signal[] }) {
  const count = Math.min(Math.max(signals.length, 1), 6);
  const groupRef = useRef<Group>(null);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y -= delta * 0.22;
      groupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.35) * 0.08;
    }
  });

  const hasSignals = signals.length > 0;
  const nodeColor = hasSignals ? "#dc2626" : "#059669";

  return (
    <group ref={groupRef}>
      {Array.from({ length: count }).map((_, i) => {
        const angle = (i / count) * Math.PI * 2;
        const radius = 2.08;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const y = Math.sin(angle * 2) * 0.42;

        return (
          <group key={i} position={[x, y, z]}>
            <mesh>
              <octahedronGeometry args={[0.11, 0]} />
              <meshStandardMaterial
                color={nodeColor}
                emissive={nodeColor}
                emissiveIntensity={0.35}
                roughness={0.2}
                metalness={0.4}
              />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.16, 0.19, 24]} />
              <meshBasicMaterial color={nodeColor} transparent opacity={0.45} side={THREE.DoubleSide} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

export default function Scene3D({ progress, signals }: Scene3DProps) {
  const riskRatio = Math.min(signals.length / 5, 1);

  return (
    <div className="w-full h-full relative">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.25, 5.1], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={1.15} />
        <directionalLight position={[4, 6, 4]} intensity={1.7} color="#fffaf0" />
        <pointLight position={[-4, -3, 3]} intensity={0.95} color="#9cb4e8" />
        <ForensicGyro progress={progress} riskRatio={riskRatio} />
        <EvidenceSatellites signals={signals} />
      </Canvas>
    </div>
  );
}

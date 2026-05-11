import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";

// Sol + Tierra orbitando — visualizacion 3D decorativa (no datos cientificos).
// Solo se renderiza en cliente (envolver con ClientOnly al usar).

function Sun() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.05;
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[1.3, 64, 64]} />
      <meshStandardMaterial
        color="#fbbf24"
        emissive="#fb923c"
        emissiveIntensity={1.5}
        roughness={1}
      />
    </mesh>
  );
}

function Earth() {
  const groupRef = useRef<THREE.Group>(null);
  const earthRef = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.25;
    if (earthRef.current) earthRef.current.rotation.y += delta * 0.6;
  });
  return (
    <group ref={groupRef}>
      <mesh ref={earthRef} position={[4.2, 0, 0]}>
        <sphereGeometry args={[0.45, 48, 48]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#0c4a6e"
          emissiveIntensity={0.35}
          roughness={0.6}
        />
      </mesh>
    </group>
  );
}

function OrbitRing() {
  return (
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <ringGeometry args={[4.15, 4.22, 96]} />
      <meshBasicMaterial color="#a855f7" transparent opacity={0.35} side={2} />
    </mesh>
  );
}

export default function SolarEarth3D() {
  return (
    <div className="w-full h-[420px] rounded-2xl overflow-hidden border border-violet-500/30 bg-space-950">
      <Canvas camera={{ position: [0, 2.5, 8], fov: 50 }}>
        <ambientLight intensity={0.25} />
        <pointLight position={[0, 0, 0]} intensity={3.5} color="#fbbf24" />
        <Stars
          radius={60}
          depth={50}
          count={2500}
          factor={4}
          fade
          speed={0.5}
        />
        <Sun />
        <Earth />
        <OrbitRing />
        <OrbitControls
          enablePan={false}
          minDistance={5}
          maxDistance={14}
          autoRotate
          autoRotateSpeed={0.5}
        />
      </Canvas>
    </div>
  );
}

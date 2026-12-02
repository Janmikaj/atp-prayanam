import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

// Animated dashed center lines rushing toward the camera
function MovingLaneMarkers() {
  const groupRef = useRef();
  const dashCount = 18;
  const spacing = 4;

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    groupRef.current.children.forEach((dash) => {
      dash.position.z += delta * 14;
      if (dash.position.z > 12) {
        dash.position.z -= dashCount * spacing;
      }
    });
  });

  return (
    <group ref={groupRef}>
      {Array.from({ length: dashCount }).map((_, i) => (
        <mesh
          key={i}
          position={[0, 0.02, -i * spacing + 10]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[0.18, 1.8]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#38bdf8"
            emissiveIntensity={2}
          />
        </mesh>
      ))}
    </group>
  );
}

// Stylized 3D car with glowing headlights & taillights
function StylizedCar({ laneX, speed, initialZ, color, isOncoming = false }) {
  const carRef = useRef();

  useFrame((_, delta) => {
    if (!carRef.current) return;
    const direction = isOncoming ? 1 : -1;
    carRef.current.position.z += direction * speed * delta;

    // Loop car smoothly back onto the horizon
    if (!isOncoming && carRef.current.position.z < -65) {
      carRef.current.position.z = 16;
    } else if (isOncoming && carRef.current.position.z > 18) {
      carRef.current.position.z = -65;
    }
  });

  return (
    <group
      ref={carRef}
      position={[laneX, 0.35, initialZ]}
      rotation={[0, isOncoming ? 0 : Math.PI, 0]}
    >
      {/* Car Lower Body */}
      <mesh castShadow>
        <boxGeometry args={[1.3, 0.45, 2.7]} />
        <meshStandardMaterial color={color} metalness={0.6} roughness={0.25} />
      </mesh>

      {/* Car Cabin */}
      <mesh position={[0, 0.4, -0.15]}>
        <boxGeometry args={[1.05, 0.4, 1.45]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.15} />
      </mesh>

      {/* Headlights (Front = +Z in local space) */}
      <mesh position={[-0.42, 0, 1.36]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>
      <mesh position={[0.42, 0, 1.36]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>

      {/* Subtle Headlight Glow Cones */}
      <mesh position={[-0.42, -0.1, 2.8]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.55, 2.8, 16, 1, true]} />
        <meshBasicMaterial
          color="#fef08a"
          transparent
          opacity={0.14}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0.42, -0.1, 2.8]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.55, 2.8, 16, 1, true]} />
        <meshBasicMaterial
          color="#fef08a"
          transparent
          opacity={0.14}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Taillights (Rear = -Z in local space) */}
      <mesh position={[-0.42, 0.02, -1.36]}>
        <boxGeometry args={[0.25, 0.1, 0.05]} />
        <meshBasicMaterial color="#f43f5e" />
      </mesh>
      <mesh position={[0.42, 0.02, -1.36]}>
        <boxGeometry args={[0.25, 0.1, 0.05]} />
        <meshBasicMaterial color="#f43f5e" />
      </mesh>
    </group>
  );
}

// Low-poly hills flanking the NH-44 highway
function LowPolyMountains() {
  const mountains = useMemo(
    () => [
      { pos: [-14, 1.8, -28], scale: [10, 5, 10], color: '#0f294a' },
      { pos: [15, 2.2, -32], scale: [12, 6, 12], color: '#0f294a' },
      { pos: [-22, 3.2, -45], scale: [16, 8.5, 14], color: '#0b1e38' },
      { pos: [20, 3.5, -48], scale: [18, 9, 15], color: '#0b1e38' },
      { pos: [-11, 1.2, -14], scale: [7, 3.2, 7], color: '#13335c' },
      { pos: [12, 1.4, -18], scale: [8, 3.6, 8], color: '#13335c' },
    ],
    []
  );

  return (
    <group>
      {mountains.map((m, idx) => (
        <mesh key={idx} position={m.pos} scale={m.scale}>
          <coneGeometry args={[1, 1, 5]} />
          <meshStandardMaterial
            color={m.color}
            roughness={0.85}
            flatShading
          />
        </mesh>
      ))}
    </group>
  );
}

// Smooth camera parallax reacting to pointer movement
function CameraRig() {
  useFrame((state) => {
    const targetX = state.pointer.x * 1.4;
    const targetY = 2.4 + state.pointer.y * 0.6;
    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      targetX,
      0.05
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      targetY,
      0.05
    );
    state.camera.lookAt(0, 0.8, -20);
  });

  return null;
}

export default function HighwayLandscape() {
  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-auto">
      <Canvas
        camera={{ position: [0, 2.4, 8], fov: 48 }}
        dpr={[1, 2]}
        gl={{ antialias: true }}
      >
        <color attach="background" args={['#061024']} />
        <fog attach="fog" args={['#061024', 18, 68]} />

        {/* Ambient & Moonlight */}
        <ambientLight intensity={0.55} color="#7dd3fc" />
        <directionalLight
          position={[10, 18, 8]}
          intensity={1.3}
          color="#bae6fd"
        />

        {/* Atmospheric Floating Particles */}
        <Sparkles
          count={70}
          scale={[35, 12, 50]}
          position={[0, 4, -20]}
          size={2}
          speed={0.3}
          color="#7dd3fc"
        />

        {/* Highway Asphalt */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -25]}>
          <planeGeometry args={[7.5, 90]} />
          <meshStandardMaterial color="#0b1324" roughness={0.65} metalness={0.2} />
        </mesh>

        {/* Left & Right Glowing Highway Edge Rails */}
        <mesh position={[-3.7, 0.05, -25]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.14, 90]} />
          <meshStandardMaterial
            color="#60a5fa"
            emissive="#3b82f6"
            emissiveIntensity={1.6}
          />
        </mesh>
        <mesh position={[3.7, 0.05, -25]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.14, 90]} />
          <meshStandardMaterial
            color="#60a5fa"
            emissive="#3b82f6"
            emissiveIntensity={1.6}
          />
        </mesh>

        {/* Ground Terrain */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, -25]}>
          <planeGeometry args={[140, 110]} />
          <meshStandardMaterial color="#07152b" roughness={0.9} />
        </mesh>

        <MovingLaneMarkers />
        <LowPolyMountains />

        {/* Outbound Lane Cars (Right Side, moving away) */}
        <StylizedCar laneX={1.8} speed={11} initialZ={-8} color="#38bdf8" />
        <StylizedCar laneX={1.8} speed={13} initialZ={-38} color="#f472b6" />

        {/* Oncoming Lane Cars (Left Side, moving toward camera) */}
        <StylizedCar
          laneX={-1.8}
          speed={14}
          initialZ={-24}
          color="#e2e8f0"
          isOncoming
        />
        <StylizedCar
          laneX={-1.8}
          speed={10}
          initialZ={-54}
          color="#818cf8"
          isOncoming
        />

        {/* Subtle Glowing Moon / Orb on the Horizon */}
        <Float speed={1.5} rotationIntensity={0.1} floatIntensity={0.4}>
          <mesh position={[9, 9.5, -52]}>
            <sphereGeometry args={[2.6, 24, 24]} />
            <meshBasicMaterial color="#bae6fd" />
          </mesh>
        </Float>

        <CameraRig />
        <Environment preset="night" />
      </Canvas>

      {/* Soft gradient overlay so hero text & search bar stay crisp and legible */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at center, rgba(6,16,36,0.2) 0%, rgba(6,16,36,0.72) 100%)',
        }}
      />
    </div>
  );
}
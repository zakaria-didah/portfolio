import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const Globe = () => {
  const meshRef = useRef();
  const wireRef = useRef();

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (meshRef.current) {
      meshRef.current.rotation.y = time * 0.2;
      meshRef.current.rotation.x = Math.sin(time * 0.1) * 0.2;
    }
    if (wireRef.current) {
      wireRef.current.rotation.y = time * -0.15;
      wireRef.current.rotation.z = time * 0.05;
    }
  });

  return (
    <group>
      {/* Main wireframe sphere */}
      <mesh ref={meshRef}>
        <icosahedronGeometry args={[2, 2]} />
        <meshBasicMaterial
          color="#00ff41"
          wireframe
          transparent
          opacity={0.15}
        />
      </mesh>
      {/* Second rotating wireframe */}
      <mesh ref={wireRef}>
        <icosahedronGeometry args={[2.2, 1]} />
        <meshBasicMaterial
          color="#58a6ff"
          wireframe
          transparent
          opacity={0.08}
        />
      </mesh>
      {/* Central glow point */}
      <mesh>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshBasicMaterial color="#00ff41" transparent opacity={0.8} />
      </mesh>
      {/* Orbiting dots */}
      {[0, 1, 2, 3, 4, 5].map(i => (
        <OrbitDot key={i} index={i} />
      ))}
    </group>
  );
};

const OrbitDot = ({ index }) => {
  const ref = useRef();
  const angle = (index / 6) * Math.PI * 2;
  const radius = 2.5;
  const speed = 0.3 + index * 0.1;

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (ref.current) {
      ref.current.position.x = Math.cos(time * speed + angle) * radius;
      ref.current.position.y = Math.sin(time * speed * 0.7 + angle) * radius * 0.5;
      ref.current.position.z = Math.sin(time * speed + angle) * radius;
    }
  });

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.05, 8, 8]} />
      <meshBasicMaterial color="#00ff41" transparent opacity={0.9} />
    </mesh>
  );
};

const WireframeGlobe = ({ style }) => {
  return (
    <div style={{ width: '100%', height: '400px', ...style }}>
      <Canvas
        camera={{ position: [0, 0, 5], fov: 50 }}
        style={{ background: 'transparent' }}
        dpr={[1, 1.5]}
      >
        <ambientLight intensity={0.3} />
        <Globe />
      </Canvas>
    </div>
  );
};

export default WireframeGlobe;

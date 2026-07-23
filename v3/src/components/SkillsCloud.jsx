import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { portfolioData } from '../data/portfolioData';
import GlitchText from './GlitchText';
import './SkillsCloud.css';

const SkillOrb = ({ position, color, label, index }) => {
  const ref = useRef();
  const initialPos = position;

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (ref.current) {
      ref.current.position.x = initialPos[0] + Math.sin(time * 0.5 + index) * 0.3;
      ref.current.position.y = initialPos[1] + Math.cos(time * 0.7 + index * 2) * 0.2;
      ref.current.position.z = initialPos[2] + Math.sin(time * 0.3 + index * 3) * 0.2;
      ref.current.rotation.x = time * 0.3;
      ref.current.rotation.y = time * 0.5;
    }
  });

  return (
    <mesh ref={ref} position={position}>
      <octahedronGeometry args={[0.25, 0]} />
      <meshBasicMaterial
        color={color}
        wireframe
        transparent
        opacity={0.6}
      />
    </mesh>
  );
};

const SkillsScene = () => {
  const groupRef = useRef();
  const skills = [
    ...portfolioData.skills.languages.map((s, i) => ({ name: s, color: '#00ff41', ring: 0, index: i })),
    ...portfolioData.skills.frontend.map((s, i) => ({ name: s, color: '#58a6ff', ring: 1, index: i })),
    ...portfolioData.skills.backend.map((s, i) => ({ name: s, color: '#bc8cff', ring: 2, index: i })),
    ...portfolioData.skills.devops.map((s, i) => ({ name: s, color: '#ffd700', ring: 3, index: i })),
  ];

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.getElapsedTime() * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Central core */}
      <mesh>
        <icosahedronGeometry args={[0.4, 1]} />
        <meshBasicMaterial color="#00ff41" wireframe transparent opacity={0.3} />
      </mesh>

      {/* Skill orbs */}
      {skills.map((skill, i) => {
        const ring = skill.ring;
        const radius = 1.5 + ring * 0.8;
        const count = ring === 0 ? portfolioData.skills.languages.length 
                    : ring === 1 ? portfolioData.skills.frontend.length
                    : ring === 2 ? portfolioData.skills.backend.length
                    : portfolioData.skills.devops.length;
        const angle = (skill.index / count) * Math.PI * 2;
        const y = (ring - 1.5) * 0.6;
        
        return (
          <SkillOrb
            key={i}
            position={[Math.cos(angle) * radius, y, Math.sin(angle) * radius]}
            color={skill.color}
            label={skill.name}
            index={i}
          />
        );
      })}

      {/* Ring lines */}
      {[1.5, 2.3, 3.1, 3.9].map((r, i) => (
        <mesh key={i} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[r - 0.01, r + 0.01, 64]} />
          <meshBasicMaterial color="#21262d" transparent opacity={0.3} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
};

const skillCategories = [
  { title: "Languages", items: portfolioData.skills.languages, color: '#00ff41', icon: '$' },
  { title: "Frontend", items: portfolioData.skills.frontend, color: '#58a6ff', icon: '>' },
  { title: "Backend", items: portfolioData.skills.backend, color: '#bc8cff', icon: '#' },
  { title: "DevOps & Infra", items: portfolioData.skills.devops, color: '#ffd700', icon: '@' },
];

const SkillsCloud = () => {
  return (
    <section id="skills" className="skills-section">
      <div className="container">
        <h2 className="section-title">
          <span className="mono-text accent">03.</span>{' '}
          <GlitchText>Technical Arsenal</GlitchText>
        </h2>
        
        <div className="skills-layout">
          <div className="skills-3d">
            <Canvas
              camera={{ position: [0, 0, 7], fov: 50 }}
              style={{ background: 'transparent' }}
              dpr={[1, 1.5]}
            >
              <ambientLight intensity={0.3} />
              <SkillsScene />
            </Canvas>
          </div>

          <div className="skills-list">
            {skillCategories.map((category, idx) => (
              <div key={idx} className="skill-category">
                <div className="category-header mono-text">
                  <span style={{ color: category.color }}>{category.icon}</span>{' '}
                  {category.title}
                </div>
                <div className="skill-tags">
                  {category.items.map((item, i) => (
                    <span key={i} className="skill-tag mono-text" style={{
                      borderColor: `${category.color}30`,
                      color: category.color,
                      backgroundColor: `${category.color}08`
                    }}>
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default SkillsCloud;

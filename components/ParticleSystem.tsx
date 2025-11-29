import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PARTICLE_COUNT, ShapeType } from '../types';
import { generateParticles } from '../utils/geometry';

interface ParticleSystemProps {
  shape: ShapeType;
  color: string;
  handFactor: number;
  isHandDetected: boolean;
}

const ParticleSystem: React.FC<ParticleSystemProps> = ({ shape, color, handFactor, isHandDetected }) => {
  const pointsRef = useRef<THREE.Points>(null);
  
  // Current positions (Float32Array)
  const currentPositions = useRef<Float32Array>(new Float32Array(PARTICLE_COUNT * 3));
  
  // Target positions based on shape
  const targetPositions = useMemo(() => {
    return generateParticles(shape);
  }, [shape]);

  // Initial setup
  useEffect(() => {
    if (pointsRef.current) {
      // Randomize start positions for effect
      const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
      for(let i=0; i<positions.length; i++) {
        positions[i] = (Math.random() - 0.5) * 10;
      }
    }
  }, []);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;

    const geometry = pointsRef.current.geometry;
    const positions = geometry.attributes.position.array as Float32Array;
    
    // Smooth factor for hand interaction
    // If no hand, breathe gently. If hand, map factor to expansion.
    let expansionScale = 1.0;
    
    if (isHandDetected) {
        // Map hand factor (0.2 closed -> 1.5 open) to expansion
        // We want closed hand = tight packed, open hand = spread out
        expansionScale = 0.5 + (handFactor * 1.5); 
        
        if (shape === ShapeType.FIREWORKS) {
             expansionScale = 1.0 + (handFactor * 4.0);
        }
    } else {
        // Idle breathing animation
        expansionScale = 1.0 + Math.sin(state.clock.elapsedTime) * 0.1;
    }

    // Lerp speed
    const speed = isHandDetected ? 4.0 * delta : 2.0 * delta;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const idx = i * 3;
      
      const tx = targetPositions[idx] * expansionScale;
      const ty = targetPositions[idx + 1] * expansionScale;
      const tz = targetPositions[idx + 2] * expansionScale;

      // Add some noise/curl for visual flair
      const noise = Math.sin(state.clock.elapsedTime + i) * 0.02;

      // Linear interpolation towards target
      positions[idx] += (tx - positions[idx]) * speed + noise;
      positions[idx + 1] += (ty - positions[idx + 1]) * speed + noise;
      positions[idx + 2] += (tz - positions[idx + 2]) * speed + noise;
    }

    geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={PARTICLE_COUNT}
          array={currentPositions.current}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.08}
        color={color}
        sizeAttenuation={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        transparent={true}
        opacity={0.8}
      />
    </points>
  );
};

export default ParticleSystem;

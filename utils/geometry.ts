import * as THREE from 'three';
import { ShapeType, PARTICLE_COUNT } from '../types';

// Helper to get random point in sphere
function randomInSphere(radius: number) {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const r = Math.cbrt(Math.random()) * radius;
  return new THREE.Vector3(
    r * Math.sin(phi) * Math.cos(theta),
    r * Math.sin(phi) * Math.sin(theta),
    r * Math.cos(phi)
  );
}

export const generateParticles = (type: ShapeType): Float32Array => {
  const positions = new Float32Array(PARTICLE_COUNT * 3);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    let x = 0, y = 0, z = 0;
    const idx = i * 3;

    switch (type) {
      case ShapeType.HEART: {
        // Parametric Heart
        const t = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.random()); // distribute evenly
        // Heart shape formula modification
        // x = 16sin^3(t)
        // y = 13cos(t) - 5cos(2t) - 2cos(3t) - cos(4t)
        // We add z thickness
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        
        x = hx * 0.2 * r + (Math.random() - 0.5); 
        y = hy * 0.2 * r + (Math.random() - 0.5);
        z = (Math.random() - 0.5) * 2;
        break;
      }

      case ShapeType.FLOWER: {
        // Rose curve / Flower
        // r = cos(k * theta)
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI; // 3D aspect
        const k = 4; // 4 petals
        const rBase = Math.cos(k * theta);
        const r = Math.abs(rBase) * 4 * Math.random();
        
        x = r * Math.sin(phi) * Math.cos(theta);
        y = r * Math.sin(phi) * Math.sin(theta);
        z = (r * Math.cos(phi)) * 0.2; // flatten slightly
        break;
      }

      case ShapeType.SATURN: {
        // Sphere + Ring
        const isRing = Math.random() > 0.6;
        if (isRing) {
          const angle = Math.random() * Math.PI * 2;
          const dist = 3.5 + Math.random() * 2;
          x = Math.cos(angle) * dist;
          z = Math.sin(angle) * dist;
          y = (Math.random() - 0.5) * 0.2;
        } else {
          // Planet body
          const vec = randomInSphere(2.5);
          x = vec.x;
          y = vec.y;
          z = vec.z;
        }
        break;
      }

      case ShapeType.BUDDHA: {
        // Approximate meditative shape (Head + Body + Base)
        const part = Math.random();
        if (part < 0.2) {
            // Head
            const vec = randomInSphere(0.8);
            x = vec.x;
            y = vec.y + 2.2;
            z = vec.z;
        } else if (part < 0.6) {
            // Body / Torso
            const vec = randomInSphere(1.5);
            x = vec.x * 1.2;
            y = vec.y;
            z = vec.z * 0.8;
        } else {
            // Base / Legs
            const angle = Math.random() * Math.PI * 2;
            const rad = 2 + Math.random();
            x = Math.cos(angle) * rad;
            y = -1.5 + (Math.random() * 1);
            z = Math.sin(angle) * rad * 0.7;
        }
        break;
      }

      case ShapeType.FIREWORKS: {
        // Sphere surface mostly, expecting to explode outwards
        const vec = randomInSphere(0.5);
        x = vec.x;
        y = vec.y;
        z = vec.z;
        break;
      }
    }

    positions[idx] = x;
    positions[idx + 1] = y;
    positions[idx + 2] = z;
  }

  return positions;
};

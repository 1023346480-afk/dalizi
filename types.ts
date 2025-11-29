export enum ShapeType {
  HEART = 'Heart',
  FLOWER = 'Flower',
  SATURN = 'Saturn',
  BUDDHA = 'Buddha',
  FIREWORKS = 'Fireworks'
}

export interface ParticleState {
  shape: ShapeType;
  color: string;
  handFactor: number; // 0 (closed) to 1 (open)
  isHandDetected: boolean;
}

export const PARTICLE_COUNT = 8000;

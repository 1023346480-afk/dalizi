import React, { useState, useCallback, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, Stars } from '@react-three/drei';
import { ShapeType } from './types';
import ParticleSystem from './components/ParticleSystem';
import Controls from './components/Controls';
import VisionWorker from './components/VisionWorker';

const App: React.FC = () => {
  const [shape, setShape] = useState<ShapeType>(ShapeType.HEART);
  const [color, setColor] = useState<string>('#ff0055');
  const [handFactor, setHandFactor] = useState<number>(0);
  const [isHandDetected, setIsHandDetected] = useState<boolean>(false);

  // Callback from vision worker
  const handleHandUpdate = useCallback((factor: number, detected: boolean) => {
    setHandFactor(factor);
    setIsHandDetected(detected);
  }, []);

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      {/* Vision Processing Layer (Hidden/Corner) */}
      <VisionWorker onHandFactorChange={handleHandUpdate} />

      {/* UI Layer */}
      <Controls 
        currentShape={shape} 
        onShapeChange={setShape}
        currentColor={color}
        onColorChange={setColor}
        onFullscreen={handleFullscreen}
      />

      {/* Status Indicator */}
      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-30 pointer-events-none">
        <div className={`px-4 py-2 rounded-full backdrop-blur-sm border transition-colors duration-500 ${
          isHandDetected 
            ? 'bg-green-500/20 border-green-500/50 text-green-200' 
            : 'bg-white/5 border-white/10 text-gray-500'
        }`}>
          <div className="flex items-center gap-2 text-sm font-medium">
             <div className={`w-2 h-2 rounded-full ${isHandDetected ? 'bg-green-400 animate-pulse' : 'bg-gray-500'}`} />
             {isHandDetected ? 'Hands Connected - Gesture to Control' : 'Waiting for hands...'}
          </div>
        </div>
      </div>

      {/* 3D Scene */}
      <Canvas 
        camera={{ position: [0, 0, 12], fov: 60 }} 
        dpr={[1, 2]}
        gl={{ antialias: false }} // Performance optimization for particles
      >
        <color attach="background" args={['#050505']} />
        
        <Suspense fallback={null}>
          <ParticleSystem 
            shape={shape} 
            color={color} 
            handFactor={handFactor} 
            isHandDetected={isHandDetected}
          />
          <OrbitControls 
            enablePan={false} 
            enableZoom={true} 
            autoRotate={!isHandDetected} 
            autoRotateSpeed={0.5} 
          />
          <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
          <Environment preset="city" />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default App;

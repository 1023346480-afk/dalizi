import React, { useState } from 'react';
import { ShapeType } from '../types';

interface ControlsProps {
  currentShape: ShapeType;
  onShapeChange: (s: ShapeType) => void;
  currentColor: string;
  onColorChange: (c: string) => void;
  onFullscreen: () => void;
}

const Controls: React.FC<ControlsProps> = ({ 
  currentShape, 
  onShapeChange, 
  currentColor, 
  onColorChange,
  onFullscreen
}) => {
  const [isOpen, setIsOpen] = useState(true);

  const colors = [
    '#ff0055', // Hot Pink
    '#00ddff', // Cyan
    '#ffaa00', // Orange
    '#aa00ff', // Purple
    '#ffffff'  // White
  ];

  return (
    <div className={`absolute left-4 top-4 z-40 transition-all duration-300 ${isOpen ? 'w-64' : 'w-12'} `}>
      <div className="bg-black/60 backdrop-blur-md border border-gray-700 rounded-2xl p-4 shadow-xl text-white overflow-hidden">
        
        <div className="flex justify-between items-center mb-4">
          {isOpen && <h1 className="font-bold text-lg tracking-wider bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent">PARTICLES</h1>}
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="p-1 hover:bg-white/10 rounded-full transition-colors"
          >
            {isOpen ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            )}
          </button>
        </div>

        {isOpen && (
          <div className="space-y-6">
            {/* Shape Select */}
            <div>
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2 block">Model</label>
              <div className="grid grid-cols-2 gap-2">
                {Object.values(ShapeType).map((shape) => (
                  <button
                    key={shape}
                    onClick={() => onShapeChange(shape)}
                    className={`text-sm py-2 px-3 rounded-lg border transition-all duration-200 ${
                      currentShape === shape 
                        ? 'bg-white/20 border-white/40 shadow-[0_0_10px_rgba(255,255,255,0.2)]' 
                        : 'bg-transparent border-white/10 hover:bg-white/5 hover:border-white/20'
                    }`}
                  >
                    {shape}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Select */}
            <div>
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2 block">Color</label>
              <div className="flex gap-3 justify-center">
                {colors.map((c) => (
                  <button
                    key={c}
                    onClick={() => onColorChange(c)}
                    className={`w-8 h-8 rounded-full border-2 transition-transform duration-200 hover:scale-110 ${
                      currentColor === c ? 'border-white scale-110 shadow-[0_0_15px_currentColor]' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: c }}
                    aria-label={`Select color ${c}`}
                  />
                ))}
              </div>
              <input 
                type="color" 
                value={currentColor}
                onChange={(e) => onColorChange(e.target.value)}
                className="w-full mt-3 h-8 rounded cursor-pointer opacity-50 hover:opacity-100 transition-opacity"
              />
            </div>

            {/* Actions */}
            <div className="pt-2 border-t border-white/10">
               <button 
                onClick={onFullscreen}
                className="w-full flex items-center justify-center gap-2 py-3 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-medium transition-colors"
               >
                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" /></svg>
                 Toggle Fullscreen
               </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Controls;

import React from 'react';

export const MathGeometryVisual: React.FC = () => {
  return (
    <div className="w-full h-full relative bg-slate-900 overflow-hidden flex flex-col justify-between p-6 select-none group border-2 border-white/20 rounded-2xl shadow-2xl">
      {/* Grid Mesh lines */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:16px_16px] opacity-80 pointer-events-none"></div>
      
      {/* Glowing coordinate circle */}
      <div className="absolute -top-12 -left-12 w-48 h-48 rounded-full bg-blue-500/10 blur-3xl group-hover:bg-blue-500/20 transition-colors duration-500 pointer-events-none"></div>
      <div className="absolute -bottom-16 -right-16 w-64 h-64 rounded-full bg-indigo-500/10 blur-3xl group-hover:bg-indigo-500/20 transition-colors duration-500 pointer-events-none"></div>

      {/* Title block */}
      <div className="relative z-10 flex justify-between items-start">
        <div>
          <span className="text-[10px] font-black text-blue-400 bg-blue-950/50 px-2.5 py-1 rounded-full border border-blue-800/30 tracking-wider uppercase">
            Mathematics Portal
          </span>
          <h3 className="text-white font-extrabold text-sm mt-1.5 tracking-tight flex items-center gap-1.5">
            Interactive Learning Sandbox
          </h3>
        </div>
        <span className="text-[10px] font-mono text-indigo-300 bg-slate-800/50 px-2 py-0.5 rounded border border-slate-700/50">
          f(x) = sin(x) • cos(x)
        </span>
      </div>

      {/* Vector Canvas Area */}
      <div className="relative flex-1 flex items-center justify-center my-4 h-[180px]">
        {/* SVG Math Diagram */}
        <svg className="w-full h-full opacity-90 transition-all duration-500" viewBox="0 0 400 200" fill="none">
          {/* Coordinate Axes */}
          <line x1="40" y1="100" x2="360" y2="100" stroke="#475569" strokeWidth="1.5" strokeDasharray="3 3" />
          <line x1="200" y1="20" x2="200" y2="180" stroke="#475569" strokeWidth="1.5" strokeDasharray="3 3" />
          
          {/* Axis Labels */}
          <text x="350" y="115" fill="#94a3b8" className="text-[10px] font-mono">X</text>
          <text x="210" y="30" fill="#94a3b8" className="text-[10px] font-mono">Y</text>

          {/* Golden Spiral/Curved Wave representing math elegance (using CSS dash array animation) */}
          <path 
            d="M 50,100 Q 125,20 200,100 T 350,100" 
            stroke="url(#sine-grad)" 
            strokeWidth="3.5" 
            strokeLinecap="round"
            className="animate-[dash_10s_linear_infinite]"
            style={{
              strokeDasharray: '300',
              strokeDashoffset: '0',
            }}
          />

          {/* Cosine secondary wave */}
          <path 
            d="M 50,100 Q 125,180 200,100 T 350,100" 
            stroke="url(#cos-grad)" 
            strokeWidth="2" 
            strokeLinecap="round"
            strokeOpacity="0.4"
            className="animate-[dash_15s_linear_infinite]"
            style={{
              strokeDasharray: '250',
              strokeDashoffset: '50',
            }}
          />

          {/* Right Triangle Construction */}
          <polygon 
            points="200,100 290,100 290,40" 
            stroke="#10b981" 
            strokeWidth="1.5" 
            fill="rgba(16, 185, 129, 0.08)"
            className="transition-all duration-300 group-hover:fill-rgba(16, 185, 129, 0.15)"
          />
          <circle cx="290" cy="40" r="4" fill="#10b981" className="animate-ping" />
          <circle cx="290" cy="40" r="3" fill="#10b981" />
          <circle cx="200" cy="100" r="3" fill="#f59e0b" />
          <circle cx="290" cy="100" r="3" fill="#3b82f6" />
          
          {/* Right angle indicator */}
          <rect x="282" y="92" width="8" height="8" stroke="#10b981" strokeWidth="1" fill="none" />

          {/* Floating Vectors */}
          <g className="transform hover:scale-105 transition-transform duration-300">
            <line x1="200" y1="100" x2="130" y2="50" stroke="#f59e0b" strokeWidth="2.5" markerEnd="url(#arrow)" />
            <text x="110" y="45" fill="#f59e0b" className="text-[10px] font-bold font-mono">v⃗ = [a, b]</text>
          </g>

          {/* Defs for gradients & markers */}
          <defs>
            <linearGradient id="sine-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#60a5fa" />
              <stop offset="50%" stopColor="#a78bfa" />
              <stop offset="100%" stopColor="#ec4899" />
            </linearGradient>
            <linearGradient id="cos-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#3b82f6" />
            </linearGradient>
            <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#f59e0b" />
            </marker>
          </defs>
        </svg>

        {/* Floating formulas overlays with animated drift */}
        <div className="absolute top-2 left-6 text-[10px] font-mono text-emerald-400 bg-slate-950/70 px-2 py-0.5 rounded border border-emerald-900/40 select-none animate-pulse">
          lim (x→0) sin(x)/x = 1
        </div>
        <div className="absolute bottom-2 right-6 text-[10px] font-mono text-yellow-400 bg-slate-950/70 px-2 py-0.5 rounded border border-yellow-900/40 select-none animate-pulse">
          det(A - λI) = 0
        </div>
        <div className="absolute top-12 right-12 text-[9px] font-mono text-pink-400 opacity-60 select-none animate-bounce">
          ∑ x² + y² = r²
        </div>
        <div className="absolute bottom-12 left-12 text-[9px] font-mono text-blue-400 opacity-60 select-none">
          d/dx (eˣ) = eˣ
        </div>
      </div>

      {/* Curriculum Summary Panel inside the graphic */}
      <div className="relative z-10 border-t border-slate-800 pt-3 flex justify-between items-center text-slate-400 font-medium text-[11px]">
        <div className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Syllabus Aligned AI</span>
        </div>
        <span>Grade 10 Mathematics Core</span>
      </div>

      {/* Embedded keyframe styles for curve dash drawing */}
      <style>{`
        @keyframes dash {
          to {
            stroke-dashoffset: -600;
          }
        }
      `}</style>
    </div>
  );
};

import React from 'react';
import { GraduationCap, Award, ShieldAlert } from 'lucide-react';

interface UserAvatarProps {
  name: string;
  role: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({ name, role, size = 'md', className = '' }) => {
  const initial = name ? name.trim().charAt(0).toUpperCase() : 'U';
  
  const getColors = () => {
    if (role === 'admin') {
      return {
        bg: 'from-[#002ba5] to-red-600',
        strokeGrad: ['#ff8a65', '#ff3d00'],
        watermark: <ShieldAlert size={16} />
      };
    } else if (role === 'teacher') {
      return {
        bg: 'from-[#002ba5] to-indigo-700',
        strokeGrad: ['#42a5f5', '#1565c0'],
        watermark: <Award size={16} />
      };
    } else {
      // Students
      const charCode = initial.charCodeAt(0) || 0;
      const gradients = [
        { bg: 'from-emerald-500 to-teal-700', strokeGrad: ['#4db6ac', '#00695c'], watermark: <GraduationCap size={16} /> },
        { bg: 'from-[#002ba5] to-cyan-600', strokeGrad: ['#4dd0e1', '#00838f'], watermark: <GraduationCap size={16} /> },
        { bg: 'from-indigo-500 to-purple-700', strokeGrad: ['#ba68c8', '#6a1b9a'], watermark: <GraduationCap size={16} /> },
        { bg: 'from-amber-500 to-orange-700', strokeGrad: ['#ffb74d', '#d84315'], watermark: <GraduationCap size={16} /> }
      ];
      return gradients[charCode % gradients.length];
    }
  };

  const { bg, strokeGrad, watermark } = getColors();

  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-lg',
    xl: 'w-20 h-20 text-2xl',
  };

  return (
    <div className={`relative inline-flex items-center justify-center select-none group ${className}`} id={`avatar-${name.toLowerCase().replace(/\s+/g, '-')}`}>
      {/* Dynamic pulse glow backing */}
      <div className={`absolute inset-0 rounded-full bg-gradient-to-r ${bg} opacity-25 blur-sm group-hover:opacity-60 group-hover:scale-115 transition-all duration-300`}></div>
      
      {/* Orbiting dashboard-themed vector ring */}
      <svg className="absolute inset-0 w-full h-full rotate-0 group-hover:rotate-180 transition-transform duration-1000 ease-out pointer-events-none" viewBox="0 0 100 100">
        <circle 
          cx="50" 
          cy="50" 
          r="46" 
          fill="none" 
          stroke={`url(#grad-${initial}-${role})`} 
          strokeWidth="3.5" 
          strokeDasharray="10 15" 
          className="opacity-60 group-hover:opacity-100 transition-opacity"
        />
        <defs>
          <linearGradient id={`grad-${initial}-${role}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={strokeGrad[0]} />
            <stop offset="100%" stopColor={strokeGrad[1]} />
          </linearGradient>
        </defs>
      </svg>

      {/* Primary SVG vector canvas mask */}
      <div className={`relative ${sizeClasses[size]} rounded-full bg-gradient-to-br ${bg} text-white font-black flex items-center justify-center border-2 border-white dark:border-slate-800 shadow-md overflow-hidden transform group-hover:scale-[1.03] transition-all duration-300`}>
        {/* Embedded math matrix grid mesh background overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:4px_4px] opacity-40"></div>
        
        {/* Dynamic diagonal shine flare */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-white/20"></div>

        {/* Big styled Initial text */}
        <span className="relative z-10 font-extrabold tracking-tight select-none">
          {initial}
        </span>

        {/* Micro sub-accent watermark inside avatar container */}
        <div className="absolute bottom-1 right-1 opacity-20 transform scale-[0.65] group-hover:scale-[0.8] group-hover:opacity-45 transition-all">
          {watermark}
        </div>
      </div>

      {/* Online indicator dot */}
      <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900 animate-pulse"></span>
    </div>
  );
};

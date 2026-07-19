import React from 'react';

interface AvatarProps {
  name: string;
  role?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({ name, role, size = 'md', className = '' }) => {
  const initials = name
    ? name
        .split(' ')
        .filter(part => part.length > 0)
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'U';

  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-xl',
  };

  // Generate a consistent gradient color based on name
  const getGradient = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const colors = [
      'from-blue-600 to-indigo-700',
      'from-purple-600 to-indigo-600',
      'from-emerald-500 to-teal-600',
      'from-amber-500 to-orange-600',
      'from-pink-600 to-rose-600',
      'from-cyan-500 to-blue-600',
    ];
    const index = Math.abs(hash) % colors.length;
    return colors[index];
  };

  const gradient = getGradient(name || 'User');

  return (
    <div
      className={`relative rounded-full flex items-center justify-center font-black text-white shadow-md bg-gradient-to-br ${gradient} ${sizeClasses[size]} shrink-0 select-none overflow-hidden border-2 border-white/20 hover:scale-105 transition-all duration-300 ${className}`}
    >
      {/* Decorative background grid/pattern inside SVG */}
      <svg className="absolute inset-0 w-full h-full opacity-20 stroke-white" fill="none" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="40" strokeWidth="1.5" strokeDasharray="3 3" />
        <line x1="10" y1="50" x2="90" y2="50" strokeWidth="1" />
        <line x1="50" y1="10" x2="50" y2="90" strokeWidth="1" />
      </svg>
      <span className="relative z-10 tracking-wider font-extrabold">{initials}</span>
    </div>
  );
};

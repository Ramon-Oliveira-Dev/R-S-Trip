import React from 'react';
import { Plane, Heart } from 'lucide-react';

export const Logo = ({ className = '', iconSize = 24 }: { className?: string, iconSize?: number }) => {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="relative flex items-center justify-center">
        <div 
          className="rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-[0_0_20px_rgba(236,72,153,0.3)]"
          style={{ width: iconSize * 1.8, height: iconSize * 1.8 }}
        >
          <Plane className="text-white relative z-10 -ml-0.5 -mt-0.5" style={{ width: iconSize, height: iconSize }} />
          <Heart className="absolute bottom-1 right-1 text-pink-200 fill-pink-200/50 z-20" style={{ width: iconSize * 0.4, height: iconSize * 0.4 }} />
        </div>
      </div>
      <span className="text-xl font-bold font-serif italic text-transparent bg-clip-text bg-gradient-to-r from-pink-200 to-purple-300">
        R&S Trip
      </span>
    </div>
  );
};

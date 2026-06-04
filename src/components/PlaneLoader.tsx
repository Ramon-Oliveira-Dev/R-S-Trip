import React from 'react';
import { motion } from 'motion/react';
import { Plane } from 'lucide-react';

interface PlaneLoaderProps {
  text?: string;
}

export function PlaneLoader({ text = 'Carregando...' }: PlaneLoaderProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 w-full">
      <div className="relative w-24 h-24 mb-6">
        {/* Rota circular tracejada */}
        <svg className="absolute inset-0 w-full h-full text-white/20" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="6 6" />
        </svg>
        
        {/* Avião animado em círculo */}
        <motion.div 
          className="absolute inset-0 flex items-center justify-center"
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
        >
          <div className="w-full h-full relative" style={{ transform: 'translateY(-40px)' }}>
             <Plane className="w-6 h-6 text-pink-500 absolute top-1/2 left-1/2 -mt-3 -ml-3" style={{ transform: 'rotate(90deg)' }} />
          </div>
        </motion.div>
      </div>
      <p className="text-slate-300 font-medium text-lg whitespace-pre-wrap text-center">{text}</p>
    </div>
  );
}

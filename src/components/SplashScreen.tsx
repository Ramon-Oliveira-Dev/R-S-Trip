import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plane, Heart, Map } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    // Sequence of animations
    const t1 = setTimeout(() => setStage(1), 800); // Show icons
    const t2 = setTimeout(() => setStage(2), 2000); // Show Text
    const t3 = setTimeout(() => setStage(3), 3500); // Fade out all
    const t4 = setTimeout(() => onComplete(), 4500); // Unmount

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: stage >= 3 ? 0 : 1 }}
      transition={{ duration: 1, ease: "easeInOut" }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950 overflow-hidden"
    >
      {/* Background Orbs */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-[40vw] h-[40vw] rounded-full bg-purple-600/30 mix-blend-screen filter blur-[100px] opacity-80 animate-blob"></div>
        <div className="absolute bottom-1/4 right-1/4 w-[35vw] h-[35vw] rounded-full bg-pink-600/20 mix-blend-screen filter blur-[100px] opacity-80 animate-blob animation-delay-2000"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.15] mix-blend-overlay"></div>
      </div>

      <div className="relative z-10 flex flex-col items-center">
        <div className="relative flex items-center justify-center w-32 h-32 mb-8">
          <AnimatePresence>
            {stage === 0 && (
              <motion.div
                key="plane"
                initial={{ scale: 0, x: -100, y: 100 }}
                animate={{ scale: 1, x: 0, y: 0 }}
                exit={{ scale: 0, opacity: 0, position: 'absolute' }}
                transition={{ type: "spring", damping: 20, stiffness: 100 }}
                className="absolute inset-0 flex items-center justify-center text-indigo-400/80"
              >
                <Plane className="w-20 h-20" strokeWidth={1.5} />
              </motion.div>
            )}
            {stage >= 1 && (
              <motion.div
                key="heart-plane"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", damping: 12, stiffness: 200 }}
                className="relative flex items-center justify-center w-28 h-28 rounded-[2rem] bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 shadow-[0_0_50px_rgba(236,72,153,0.3)] group"
              >
                <div className="absolute inset-0 bg-white/10 rounded-[2rem] animate-pulse"></div>
                <Plane className="w-14 h-14 text-white relative z-10 -ml-1 -mt-1" />
                <Heart className="absolute bottom-4 right-4 w-6 h-6 text-pink-200 fill-pink-200/80 z-20" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {stage >= 2 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="text-center"
            >
              <h1 className="text-5xl font-serif italic text-transparent bg-clip-text bg-gradient-to-r from-pink-300 via-purple-200 to-indigo-300 mb-4 tracking-tight drop-shadow-lg">
                R&S Trip
              </h1>
              <motion.div
                 initial={{ opacity: 0 }}
                 animate={{ opacity: 1 }}
                 transition={{ delay: 0.5, duration: 1 }}
                 className="flex items-center gap-2 justify-center text-slate-400 font-light tracking-widest text-sm uppercase"
              >
                <Map className="w-4 h-4" />
                <span>Explorem o mundo juntos</span>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

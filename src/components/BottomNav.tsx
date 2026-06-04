import React from 'react';
import { Home, Map, Sparkles, Navigation, Settings } from 'lucide-react';
import { motion } from 'motion/react';

type TabType = 'home' | 'my-trips' | 'create' | 'current-trip' | 'settings' | 'alerts';

interface BottomNavProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
}

export function BottomNav({ activeTab, setActiveTab }: BottomNavProps) {
  const navItems = [
    { id: 'my-trips', icon: Map, label: 'Viagens' },
    { id: 'create', icon: Sparkles, label: 'Criar' },
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'current-trip', icon: Navigation, label: 'Roteiro' },
    { id: 'settings', icon: Settings, label: 'Ajustes' },
  ];

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-[500px]">
      <div className="relative flex items-center justify-between p-1.5 rounded-3xl bg-slate-950/70 backdrop-blur-3xl border border-white/10 shadow-[0_8px_40px_rgba(0,0,0,0.5)] shadow-pink-500/5 overflow-hidden">
        
        {/* Subtle romantic glow overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-pink-500/10 via-purple-500/10 to-indigo-500/10 pointer-events-none rounded-3xl opacity-50"></div>

        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as TabType)}
              className={`relative flex flex-col items-center justify-center flex-1 h-14 rounded-2xl transition-all duration-300 group z-10 ${
                isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {/* Active Background Pill */}
              {isActive && (
                <motion.div
                  layoutId="bottom-nav-active-pill"
                  className="absolute inset-0 bg-gradient-to-br from-white/10 to-white/[0.04] rounded-2xl border border-white/10 pointer-events-none"
                  transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                />
              )}

              <Icon 
                className={`w-5.5 h-5.5 mb-1 transition-transform duration-300 ${
                  isActive ? '-translate-y-0.5 drop-shadow-[0_0_8px_rgba(236,72,153,0.6)] text-pink-300' : 'group-hover:scale-110 group-active:scale-95'
                }`} 
              />
              <span className={`text-[9px] font-medium tracking-wide transition-all duration-300 ${
                isActive ? 'opacity-100 translate-y-0 text-white' : 'opacity-70 translate-y-0.5 group-hover:opacity-100'
              }`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

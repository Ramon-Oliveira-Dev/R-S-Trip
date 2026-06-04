import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CloudRain, Sun, Cloud, Thermometer, Wind, Compass, Sparkles, MapPin, RefreshCw, Heart, Eye } from 'lucide-react';

interface MiniWeatherProps {
  currentDestination?: string;
}

const WEATHER_PRESETS: Record<string, {
  temp: number;
  condition: string;
  icon: string;
  humidity: number;
  wind: string;
  romanticIdea: string;
}> = {
  'Paris, França': {
    temp: 16,
    condition: 'Chuva Leve 🌧️',
    icon: 'rain',
    humidity: 82,
    wind: '12 km/h',
    romanticIdea: 'Perfeito para se abrigarem em uma cafeteria clássica e dividirem um croissant quentinho.'
  },
  'Roma, Itália': {
    temp: 24,
    condition: 'Ensolarado ☀️',
    icon: 'sun',
    humidity: 45,
    wind: '8 km/h',
    romanticIdea: 'Clima perfeito para caminhar de mãos dadas tomando um gelato artesanal perto da Fontana di Trevi!'
  },
  'Gramado, Brasil': {
    temp: 11,
    condition: 'Neblina Aconchegante 🌫️',
    icon: 'fog',
    humidity: 90,
    wind: '6 km/h',
    romanticIdea: 'Ótima noite para acender a lareira e degustar uma sequência de fondue acompanhada de um bom vinho.'
  },
  'Bali, Indonésia': {
    temp: 29,
    condition: 'Sol Tropical 🌴',
    icon: 'sun',
    humidity: 78,
    wind: '14 km/h',
    romanticIdea: 'Que tal assistirem ao pôr do sol na praia e jantarem à luz de velas pé na areia?'
  },
  'Maldivas': {
    temp: 31,
    condition: 'Céu Limpo 🌊',
    icon: 'sun',
    humidity: 62,
    wind: '15 km/h',
    romanticIdea: 'Nadarem juntos com os peixes coloridos ou descansarem no bangalô sobre as águas mornas.'
  }
};

export function MiniWeather({ currentDestination }: MiniWeatherProps) {
  const [destination, setDestination] = useState<string>('Paris, França');
  const [data, setData] = useState(WEATHER_PRESETS['Paris, França']);
  const [isLoading, setIsLoading] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Sync with active trip destination if passed
  useEffect(() => {
    if (currentDestination) {
      const match = Object.keys(WEATHER_PRESETS).find(
        key => key.toLowerCase().includes(currentDestination.toLowerCase()) || 
               currentDestination.toLowerCase().includes(key.toLowerCase())
      );
      if (match) {
        setDestination(match);
        setData(WEATHER_PRESETS[match]);
      } else {
        // Create custom dynamic fake weather for third-party destination
        setDestination(currentDestination);
        setData({
          temp: 22,
          condition: 'Parcialmente Nublado ⛅',
          icon: 'cloud',
          humidity: 60,
          wind: '10 km/h',
          romanticIdea: `Aproveitem cada ruazinha deliciosa de ${currentDestination} juntinhos!`
        });
      }
    }
  }, [currentDestination]);

  const handleRefresh = async (destKey: string) => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    
    if (WEATHER_PRESETS[destKey]) {
      setDestination(destKey);
      setData(WEATHER_PRESETS[destKey]);
    } else {
      setDestination(destKey);
      setData({
        temp: Math.floor(Math.random() * (32 - 12) + 12),
        condition: Math.random() > 0.5 ? 'Tempo Firme ☀️' : 'Chuva Leve 🌧️',
        icon: Math.random() > 0.5 ? 'sun' : 'rain',
        humidity: Math.floor(Math.random() * (90 - 40) + 40),
        wind: `${Math.floor(Math.random() * 20 + 5)} km/h`,
        romanticIdea: `Descubram as melhores lendas e vistas exuberantes em ${destKey}! ✨`
      });
    }
    setIsLoading(false);
  };

  return (
    <div className="glass-panel border border-white/10 p-5 rounded-3xl bg-gradient-to-br from-indigo-950/20 via-pink-950/5 to-slate-950/40 relative overflow-hidden">
      {"/*"} Decorative pulse blur glow {"*/"}
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-pink-500/10 rounded-full blur-2xl pointer-events-none" />

      <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-white/5 relative z-20">
        <span className="text-[10px] text-pink-300 font-bold uppercase tracking-wider flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-pink-400" />
          Clima Premium no Destino
        </span>

        {/* Sleek Popup Selector */}
        <div className="relative">
          <button 
            type="button"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-1.5 bg-slate-900/50 hover:bg-slate-800/80 text-white border border-white/10 rounded-xl text-[11px] py-1 px-3 transition-colors cursor-pointer select-none"
          >
            <span>{destination.split(',')[0]}</span>
            <span className={`text-[8px] text-pink-400 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`}>▼</span>
          </button>

          <AnimatePresence>
            {isDropdownOpen && (
              <>
                <div className="fixed inset-0 z-40 bg-transparent" onClick={() => setIsDropdownOpen(false)} />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -5 }}
                  className="absolute right-0 top-full mt-2 w-48 bg-slate-950/95 border border-pink-500/25 backdrop-blur-2xl rounded-2xl p-1.5 z-50 shadow-[0_10px_30px_rgba(236,72,153,0.25)] flex flex-col gap-0.5 overflow-hidden"
                >
                  <p className="px-2 py-1 text-[9px] font-bold text-pink-400 uppercase tracking-wider font-mono">
                    Alterar Destino
                  </p>
                  {[
                    { value: "Paris, França", label: "Paris", icon: "🗼" },
                    { value: "Roma, Itália", label: "Roma", icon: "🏛️" },
                    { value: "Gramado, Brasil", label: "Gramado", icon: "🌲" },
                    { value: "Bali, Indonésia", label: "Bali", icon: "🌴" },
                    { value: "Maldivas", label: "Maldivas", icon: "🐠" },
                  ].map((preset) => (
                    <button
                      key={preset.value}
                      onClick={() => {
                        handleRefresh(preset.value);
                        setIsDropdownOpen(false);
                      }}
                      className={`text-left text-xs px-2.5 py-1.5 rounded-xl flex items-center justify-between transition-colors cursor-pointer ${
                        destination === preset.value 
                          ? 'bg-pink-500/20 text-pink-200 font-semibold border-l-2 border-pink-500' 
                          : 'text-slate-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <span>{preset.label}</span>
                      <span>{preset.icon}</span>
                    </button>
                  ))}
                  
                  {currentDestination && !['Paris, França', 'Roma, Itália', 'Gramado, Brasil', 'Bali, Indonésia', 'Maldivas'].includes(currentDestination) && (
                    <button
                      onClick={() => {
                        handleRefresh(currentDestination);
                        setIsDropdownOpen(false);
                      }}
                      className={`text-left text-xs px-2.5 py-1.5 rounded-xl flex items-center justify-between transition-colors cursor-pointer ${
                        destination === currentDestination 
                          ? 'bg-pink-500/20 text-pink-200 font-semibold border-l-2 border-pink-500' 
                          : 'text-slate-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <span className="truncate max-w-[120px]">{currentDestination}</span>
                      <span>📍</span>
                    </button>
                  )}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div 
          key={destination}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 10 }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          {/* Temperature & Icon */}
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-3xl shadow-inner relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              {data.icon === 'sun' && <Sun className="w-7 h-7 text-amber-400 animate-[spin_12s_linear_infinite]" />}
              {data.icon === 'rain' && <CloudRain className="w-7 h-7 text-indigo-300" />}
              {data.icon === 'cloud' && <Cloud className="w-7 h-7 text-slate-300" />}
              {data.icon === 'fog' && <Compass className="w-7 h-7 text-slate-400 animate-pulse" />}
            </div>

            <div className="text-left">
              <div className="flex items-center gap-1 text-white">
                <MapPin className="w-3.5 h-3.5 text-pink-400" />
                <span className="text-sm font-semibold tracking-tight">{destination}</span>
              </div>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-mono font-bold text-white leading-none">{data.temp}°C</span>
                <span className="text-xs text-slate-300 font-medium">{data.condition}</span>
              </div>
            </div>
          </div>

          {/* Spark humidity / romantic advice */}
          <div className="flex-1 min-w-0 sm:max-w-xs bg-white/5 border border-white/5 rounded-2xl p-3 text-left">
            <span className="text-[9px] uppercase tracking-wider font-semibold text-pink-300 flex items-center gap-1">
              <Heart className="w-3 h-3 fill-pink-500 text-pink-400 shrink-0" />
              Dica Romântica IA
            </span>
            <p className="text-[11px] text-slate-200 mt-1 font-light leading-relaxed">
              {data.romanticIdea}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center justify-between gap-4 mt-4 pt-3 border-t border-white/5 text-[10px] text-slate-500">
        <span className="flex items-center gap-1">
          <Wind className="w-3.5 h-3.5 text-slate-600" /> Vento: {data.wind}
        </span>
        <span className="flex items-center gap-1">
          <Thermometer className="w-3.5 h-3.5 text-slate-600" /> Umidade: {data.humidity}%
        </span>
        <button 
          onClick={() => handleRefresh(destination)}
          className="text-pink-400 hover:text-white transition-colors flex items-center gap-1 font-bold bg-white/5 hover:bg-white/10 px-2 py-0.5 rounded cursor-pointer"
        >
          <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} /> Atualizar
        </button>
      </div>

    </div>
  );
}

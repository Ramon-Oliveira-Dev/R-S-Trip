import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, Navigation, Calendar, Compass, Heart, CloudLightning } from 'lucide-react';

interface CreateTripViewProps {
  onOpenIA: () => void;
  onOpenManual: () => void;
}

export function CreateTripView({ onOpenIA, onOpenManual }: CreateTripViewProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }} 
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="w-full max-w-4xl mx-auto px-4 sm:px-8 space-y-8 pb-16 animate-fade-in"
    >
      {/* Header Section */}
      <div className="text-center md:text-left space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-pink-500/10 to-indigo-500/10 border border-pink-500/20 text-pink-300 text-xs font-semibold uppercase tracking-wider backdrop-blur-md">
          <Compass className="w-3.5 h-3.5 animate-spin-slow" /> Estúdio de Criação
        </div>
        <h2 className="text-3.5xl sm:text-5xl font-serif text-white tracking-tight leading-none">
          Qual é o próximo destino <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-300 to-indigo-400 font-extrabold">do nosso amor?</span>
        </h2>
        <p className="text-slate-400 text-sm sm:text-base max-w-xl">
          Selecione o formato ideal para desenhar o próximo capítulo das suas memórias compartilhadas.
        </p>
      </div>

      {/* Primary Selection Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* IA Generator Card */}
        <div 
          onClick={onOpenIA}
          className="group relative rounded-3xl p-8 border border-white/10 bg-gradient-to-br from-indigo-950/20 via-pink-950/15 to-transparent backdrop-blur-xl hover:border-pink-500/40 hover:shadow-[0_0_50px_rgba(236,72,153,0.2)] hover:scale-[1.01] transition-all duration-300 cursor-pointer flex flex-col justify-between space-y-6 overflow-hidden min-h-[340px]"
        >
          {/* Accent lighting dots */}
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-pink-500/20 rounded-full blur-3xl group-hover:bg-pink-500/35 transition-all duration-500 pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="space-y-4 relative z-10">
            <div className="w-14 h-14 rounded-2xl bg-pink-500/20 border border-pink-500/40 flex items-center justify-center text-pink-300 group-hover:rotate-6 group-hover:scale-110 shadow-lg shadow-pink-500/10 transition-all duration-300">
              <Sparkles className="w-7 h-7" />
            </div>
            
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-pink-500/20 text-pink-200 text-[10px] font-bold uppercase tracking-wider mb-2">
                Recomendado
              </div>
              <h3 className="text-2xl font-serif font-semibold text-white group-hover:text-pink-300 transition-colors">
                Roteiro Inteligente com IA
              </h3>
              <p className="text-slate-300 text-sm leading-relaxed mt-2 font-light">
                Nossa IA generativa cria um itinerário romântico exclusivo baseado no orçamento, estilo de hospedagem preferido e ritmo ideal de vocês.
              </p>
            </div>
          </div>

          <button className="w-full relative py-3.5 px-6 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-650 font-semibold text-white shadow-md shadow-pink-500/11 flex items-center justify-center gap-2 overflow-hidden cursor-pointer active:scale-95 transition-all">
            <span className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <span className="relative z-10">Iniciar Planejamento IA</span>
            <Sparkles className="w-4 h-4 relative z-10 animate-pulse" />
          </button>
        </div>

        {/* Manual Planner Card */}
        <div 
          onClick={onOpenManual}
          className="group relative rounded-3xl p-8 border border-white/10 bg-gradient-to-br from-slate-900/40 via-indigo-950/10 to-transparent backdrop-blur-xl hover:border-indigo-500/40 hover:shadow-[0_0_50px_rgba(99,102,241,0.2)] hover:scale-[1.01] transition-all duration-300 cursor-pointer flex flex-col justify-between space-y-6 overflow-hidden min-h-[340px]"
        >
          {/* Accent lighting dots */}
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-500/20 rounded-full blur-3xl group-hover:bg-indigo-500/35 transition-all duration-500 pointer-events-none" />
          
          <div className="space-y-4 relative z-10">
            <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-300 group-hover:rotate-6 group-hover:scale-110 shadow-lg shadow-indigo-500/10 transition-all duration-300">
              <Navigation className="w-7 h-7" />
            </div>

            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-200 text-[10px] font-bold uppercase tracking-wider mb-2">
                Livre
              </div>
              <h3 className="text-2xl font-serif font-semibold text-white group-hover:text-indigo-300 transition-colors">
                Planejamento Livre / Manual
              </h3>
              <p className="text-slate-300 text-sm leading-relaxed mt-2 font-light">
                Monte o itinerário do zero escolhendo o destino inicial. Adicione e gerencie as atividades manualmente de forma livre, criando recordações únicas de forma direta.
              </p>
            </div>
          </div>

          <button className="w-full py-3.5 px-6 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer">
            <span>Começar do Zero</span>
            <Calendar className="w-4 h-4 text-indigo-400" />
          </button>
        </div>

      </div>

      {/* Inspirational Proactive AI Info Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex items-start gap-4 hover:bg-white/10 transition-all">
          <div className="p-2.5 rounded-xl bg-pink-500/10 text-pink-400 shrink-0">
            <CloudLightning className="w-5 h-5 animate-bounce" />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-white">Concierge IA de Clima</h4>
            <p className="text-xs text-slate-400 leading-relaxed font-light">Se chover no dia de um passeio ao ar livre planejado, o Pocket Concierge te avisa e sugere de imediato opções de café, museu ou atividades indoor.</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex items-start gap-4 hover:bg-white/10 transition-all">
          <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 shrink-0">
            <Heart className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-white">Botão de Cansaço Ativo</h4>
            <p className="text-xs text-slate-400 leading-relaxed font-light font-sans">Exaustos após um dia cheio de trilhas? Clique em "Estamos Exaustos" na aba de viagem e o concierge reorganiza a noite para relaxar.</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

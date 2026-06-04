import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bell, HelpCircle, ShieldAlert, CreditCard, Hotel, AlertTriangle, Play,
  TrendingDown, Check, Zap, Coffee, MapPin, Clock, Calendar, CheckCircle, Info, Heart, X
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { updateTripSensory } from '../services/trips';

interface SmartAlertsHubProps {
  activeTrip: any;
  activities: any[];
  coupleId: string;
}

interface SimulatedDeviceAlert {
  id: string;
  type: 'card_bill' | 'cancel_deadline' | 'morning_briefing' | 'checkin_contextual' | 'emergency_recalculate';
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  actionText?: string;
  actionPayload?: any;
}

export function SmartAlertsHub({ activeTrip, activities, coupleId }: SmartAlertsHubProps) {
  // Input states for configuration
  const [closingDay, setClosingDay] = useState<number>(10);
  const [emergencyLimit, setEmergencyLimit] = useState<number>(2000);
  const [currentSpent, setCurrentSpent] = useState<number>(1450);
  const [selectedDemoTrip, setSelectedDemoTrip] = useState<string>('Paris, França');

  // Triggering & Alert state
  const [alertsList, setAlertsList] = useState<SimulatedDeviceAlert[]>([]);
  const [activeScreenPush, setActiveScreenPush] = useState<SimulatedDeviceAlert | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  // Sync with Database config (if online)
  useEffect(() => {
    if (activeTrip) {
      if (activeTrip.destination) setSelectedDemoTrip(activeTrip.destination);
      if (activeTrip.credit_card_closing_day) setClosingDay(activeTrip.credit_card_closing_day);
      if (activeTrip.emergency_fund_limit) setEmergencyLimit(activeTrip.emergency_fund_limit);
    }
  }, [activeTrip]);

  // Handle saving configurations to the cloud/local cache
  const handleSaveConfig = async () => {
    setIsSyncing(true);
    try {
      if (activeTrip?.id) {
        // Save using our updated trips sensory helpers / supabase direct
        const { error } = await supabase
          .from('trips')
          .update({
            credit_card_closing_day: closingDay,
            emergency_fund_limit: emergencyLimit
          })
          .eq('id', activeTrip.id);

        if (error) throw error;
      }
      
      // Store locally too
      localStorage.setItem(`couple_card_day_${coupleId}`, String(closingDay));
      localStorage.setItem(`couple_emergency_limit_${coupleId}`, String(emergencyLimit));
      
      // Generate positive push notification feedback that says setup synced with Supabase Edge
      triggerSimulatedNotification(
        'card_bill',
        'Configurações Sincronizadas (Supabase)',
        `Parâmetros de cartão (Melhor dia de compra: dia ${closingDay}) e emergência (R$ ${emergencyLimit}) salvos com sucesso na nuvem!`
      );
    } catch (err) {
      console.warn("Failed syncing limits to cloud direct, saved locally", err);
      // Local fallback
      localStorage.setItem(`couple_card_day_${coupleId}`, String(closingDay));
      localStorage.setItem(`couple_emergency_limit_${coupleId}`, String(emergencyLimit));
      triggerSimulatedNotification(
        'card_bill',
        'Atualizado Localmente',
        `Parâmetros sincronizados no cache offline. Serão atualizados no Supabase quando restabelecer conexão!`
      );
    } finally {
      setIsSyncing(false);
    }
  };

  // Sound chime effect (audio synthesis using Web Audio API so it plays nice without external files)
  const playChime = () => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      
      // Sweet double bell ding
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc1.frequency.setValueAtTime(880, ctx.currentTime); // A5
      osc2.frequency.setValueAtTime(1318.51, ctx.currentTime); // E6 high
      
      gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
      
      osc1.start();
      osc2.start();
      osc1.stop(ctx.currentTime + 0.8);
      osc2.stop(ctx.currentTime + 0.8);
    } catch (e) {
      // safe fallback on browser sandbox block
    }
  };

  const triggerSimulatedNotification = (
    type: SimulatedDeviceAlert['type'],
    title: string,
    message: string,
    actionText?: string
  ) => {
    const newAlert: SimulatedDeviceAlert = {
      id: `alert-${Date.now()}`,
      type,
      title,
      message,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      isRead: false,
      actionText
    };

    setAlertsList(prev => [newAlert, ...prev]);
    setActiveScreenPush(newAlert);
    playChime();

    // Auto dismiss high notification pop tracker after 6.5s
    setTimeout(() => {
      setActiveScreenPush(prev => prev?.id === newAlert.id ? null : prev);
    }, 6500);
  };

  // Demo simulation buttons
  const demoCardBill = () => {
    triggerSimulatedNotification(
      'card_bill',
      '💳 Melhor dia de compra! Fatura Fechou',
      `Eba! A fatura do cartão de vocês fechou hoje (Dia ${closingDay}). Comprem agora as passagens de R$ 2.500 para ter 40 dias para pagar!`,
      'Aproveitar Oferta'
    );
  };

  const demoCancelDeadline = () => {
    triggerSimulatedNotification(
      'cancel_deadline',
      '🏨 Alerta de Reserva: Prazo de Cancelamento',
      `Atenção Ramón e Sarah: O prazo para cancelar grátis o Hotel em ${selectedDemoTrip} termina em 48h. Desejam manter a reserva?`,
      'Ver Voucher no Booking'
    );
  };

  const demoMorningBriefing = () => {
    const count = activities.filter(a => a.dayNumber === 1).length || 3;
    const estCost = activities.reduce((sum, a) => sum + (a.estimatedCost || 0), 0) || 520;
    triggerSimulatedNotification(
      'morning_briefing',
      '☀️ Morning Briefing: Começando o Dia Juntos',
      `Bom dia! Hoje temos ${count} compromissos marcados no roteiro. O saldo restante sugerido é de R$ ${(emergencyLimit - currentSpent).toFixed(2)}. Tenham uma ótima aventura!`,
      'Ver Roteiro de Hoje'
    );
  };

  const demoCheckinContext = () => {
    triggerSimulatedNotification(
      'checkin_contextual',
      '🍽️ Check-in Contextual: Próxima Atividade',
      `Sua reserva no Bistrô de ${selectedDemoTrip} é em 45 min. O menu estimado custa R$ 180 no total. Cliquem para abrir rota.`,
      'Traçar Rota no Mapa'
    );
  };

  const demoEmergencyRecalculate = () => {
    triggerSimulatedNotification(
      'emergency_recalculate',
      '🚨 Alerta do Fundo de Emergência IA',
      `Identificamos que vocês gastaram R$ 150 adicionais no Uber hoje. Para manter a saúde financeira, sugerimos trocar o jantar de quinta por bistrô local. Quer recalcular?`,
      'Recalcular Roteiro'
    );
  };

  return (
    <div className="glass-panel border border-white/10 p-5 sm:p-7 rounded-3xl space-y-6 bg-gradient-to-br from-slate-900/40 via-indigo-950/20 to-slate-950/50">
      
      {/* Title block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <h3 className="text-xl sm:text-2xl font-serif text-white tracking-tight flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-400 animate-pulse" />
            Central de Notificações Inteligentes
          </h3>
          <p className="text-slate-400 text-xs mt-1">
            Notificações push híbridas do dispositivo (Local Push) combinadas com Cloud Schedulers do Supabase.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400 font-medium">Bip de Notificação:</span>
          <button 
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`px-3 py-1.5 rounded-xl border font-bold transition-all ${
              soundEnabled 
                ? 'bg-pink-500/10 border-pink-500/30 text-pink-300' 
                : 'bg-white/5 border-white/10 text-slate-500'
            }`}
          >
            {soundEnabled ? 'Ativado 🔊' : 'Mudo 🔇'}
          </button>
        </div>
      </div>

      {/* Screen Floating Push Simulator Banner */}
      <AnimatePresence>
        {activeScreenPush && (
          <motion.div
            initial={{ opacity: 0, y: -40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92, y: -20 }}
            className="p-4 bg-slate-900/95 border-2 border-pink-500/50 rounded-2xl shadow-[0_20px_50px_rgba(236,72,153,0.3)] backdrop-blur-md relative z-50 flex gap-3 max-w-md mx-auto"
          >
            <div className="w-10 h-10 rounded-xl bg-pink-500/20 text-pink-400 flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5 animate-bounce" />
            </div>
            
            <div className="flex-1 min-w-0 pr-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-pink-300">Push Notification Diário</span>
                <span className="text-[10px] text-slate-400">{activeScreenPush.timestamp}</span>
              </div>
              <h4 className="text-sm font-semibold text-white mt-1">{activeScreenPush.title}</h4>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">{activeScreenPush.message}</p>
              
              {activeScreenPush.actionText && (
                <button 
                  onClick={() => {
                    alert(`Interação ativada! Abrindo contextualizador para: "${activeScreenPush.actionText}"`);
                    setActiveScreenPush(null);
                  }}
                  className="mt-3.5 py-1 px-3 bg-pink-500 hover:bg-pink-600 text-white text-[11px] font-bold rounded-lg transition-transform active:scale-95 cursor-pointer"
                >
                  {activeScreenPush.actionText}
                </button>
              )}
            </div>

            <button 
              onClick={() => setActiveScreenPush(null)}
              className="absolute top-2 right-2 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column: Setup parameters & triggering demos */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Card Database setup form */}
          <div className="bg-white/5 border border-white/5 p-5 rounded-2xl space-y-4">
            <span className="text-[10px] text-pink-300 font-bold uppercase tracking-wider block">1. Banco de Dados / Parâmetros do Casal (Supabase)</span>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[11px] text-slate-300 font-semibold block">Dia de Vencimento do Cartão (1 - 31)</label>
                <input 
                  type="number"
                  min="1"
                  max="31"
                  value={closingDay}
                  onChange={(e) => setClosingDay(Math.max(1, Math.min(31, parseInt(e.target.value) || 1)))}
                  className="w-full px-3 py-2 bg-slate-950/60 border border-white/10 text-white rounded-xl text-xs focus:outline-none focus:border-pink-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] text-slate-300 font-semibold block">Fundo de Emergência Limite (R$)</label>
                <input 
                  type="number"
                  value={emergencyLimit}
                  onChange={(e) => setEmergencyLimit(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full px-3 py-2 bg-slate-950/60 border border-white/10 text-white rounded-xl text-xs focus:outline-none focus:border-pink-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-slate-400 flex items-center gap-1.5 leading-tight">
                <Info className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                Sincroniza limites pré e durante as viagens estimadas.
              </span>
              <button
                onClick={handleSaveConfig}
                disabled={isSyncing}
                className="px-4 py-2 bg-gradient-to-r from-pink-500 to-indigo-600 hover:opacity-90 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isSyncing ? "Salvando..." : <> Sincronizar Supabase</>}
              </button>
            </div>
          </div>

          {/* Trigger interactive simulation */}
          <div className="space-y-3">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">2. Simulador Interativo de Casos Reais (Clique para Testar)</span>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              
              <button 
                onClick={demoCardBill}
                className="p-4 bg-slate-900/60 border border-white/5 hover:border-pink-500/20 text-left rounded-xl transition-all duration-300 hover:bg-slate-900/90 flex flex-col justify-between space-y-3 shrink-0 active:scale-98"
              >
                <div className="flex justify-between items-center w-full">
                  <span className="p-2 bg-pink-500/10 text-pink-400 rounded-lg"><CreditCard className="w-4 h-4"/></span>
                  <span className="text-[9px] bg-pink-500/25 text-pink-200 px-2 py-0.5 rounded-full font-bold">PRÉ-VIAGEM</span>
                </div>
                <div>
                  <h5 className="text-xs font-bold text-white">Faturamento do Cartão</h5>
                  <p className="text-[10px] text-slate-400 mt-1">Simula o alerta de melhor dia de compra de passagens.</p>
                </div>
              </button>

              <button 
                onClick={demoCancelDeadline}
                className="p-4 bg-slate-900/60 border border-white/5 hover:border-indigo-500/20 text-left rounded-xl transition-all duration-300 hover:bg-slate-900/90 flex flex-col justify-between space-y-3 shrink-0 active:scale-98"
              >
                <div className="flex justify-between items-center w-full">
                  <span className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg"><Hotel className="w-4 h-4"/></span>
                  <span className="text-[9px] bg-indigo-500/25 text-indigo-200 px-2 py-0.5 rounded-full font-bold">CANCELAMENTO</span>
                </div>
                <div>
                  <h5 className="text-xs font-bold text-white">Prazo de Cancelamento</h5>
                  <p className="text-[10px] text-slate-400 mt-1">Avisa 48h antes da multa do Booking para hotel.</p>
                </div>
              </button>

              <button 
                onClick={demoMorningBriefing}
                className="p-4 bg-slate-900/60 border border-white/5 hover:border-yellow-500/20 text-left rounded-xl transition-all duration-300 hover:bg-slate-900/90 flex flex-col justify-between space-y-3 shrink-0 active:scale-98"
              >
                <div className="flex justify-between items-center w-full">
                  <span className="p-2 bg-yellow-500/10 text-yellow-400 rounded-lg"><Coffee className="w-4 h-4"/></span>
                  <span className="text-[9px] bg-yellow-500/25 text-yellow-200 px-2 py-0.5 rounded-full font-bold">DIÁRIO</span>
                </div>
                <div>
                  <h5 className="text-xs font-bold text-white">Morning Briefing (08h00)</h5>
                  <p className="text-[10px] text-slate-400 mt-1">Gera o log matinal consolidado de hoje.</p>
                </div>
              </button>

              <button 
                onClick={demoCheckinContext}
                className="p-4 bg-slate-900/60 border border-white/5 hover:border-emerald-500/20 text-left rounded-xl transition-all duration-300 hover:bg-slate-900/90 flex flex-col justify-between space-y-3 shrink-0 active:scale-98"
              >
                <div className="flex justify-between items-center w-full">
                  <span className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg"><Clock className="w-4 h-4"/></span>
                  <span className="text-[9px] bg-emerald-500/25 text-emerald-200 px-2 py-0.5 rounded-full font-bold">CONTEXTUAL</span>
                </div>
                <div>
                  <h5 className="text-xs font-bold text-white">Aviso de Compromisso</h5>
                  <p className="text-[10px] text-slate-400 mt-1">Dispara 45 min antes do compromisso com custo estimado.</p>
                </div>
              </button>

              <button 
                onClick={demoEmergencyRecalculate}
                className="p-4 bg-slate-900/60 border border-white/5 hover:border-red-500/20 text-left rounded-xl transition-all duration-300 hover:bg-slate-900/90 col-span-1 sm:col-span-2 flex flex-row items-center justify-between p-4 shrink-0 active:scale-98"
              >
                <div className="flex items-center gap-3">
                  <span className="p-2.5 bg-red-500/10 text-red-400 rounded-xl"><AlertTriangle className="w-5 h-5 animate-pulse"/></span>
                  <div>
                    <h5 className="text-xs font-bold text-white text-left">Gatilho de Emergência IA (Gasto Não Planejado)</h5>
                    <p className="text-[10px] text-slate-400 mt-0.5 text-left">Gera um recálculo automático após estourar orçamento diário.</p>
                  </div>
                </div>
                <span className="text-[9px] bg-red-500/20 text-red-300 px-2.5 py-1 rounded-full font-bold">SEGURANÇA</span>
              </button>

            </div>
          </div>

        </div>

        {/* Right column: Notification Lock screen device */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="bg-slate-950/80 border border-white/10 rounded-3xl p-5 flex-1 flex flex-col justify-between relative min-h-[380px] overflow-hidden">
            {/* Phone notch bezel style */}
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-28 h-4 bg-black rounded-b-xl z-20" />
            
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  Histórico Local Recente
                </span>
                <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full font-semibold font-mono">
                  {alertsList.length} Notificações
                </span>
              </div>

              <div className="space-y-2 max-h-[290px] overflow-y-auto pr-1 scrollbar-thin">
                {alertsList.length === 0 ? (
                  <div className="text-center py-12 space-y-2">
                    <Bell className="w-8 h-8 text-slate-700 mx-auto animate-pulse" />
                    <p className="text-xs text-slate-500">Nenhum evento disparado ainda no dispositivo de Sarah ou Ramon.</p>
                    <p className="text-[10px] text-slate-600">Clique em qualquer um dos botões de simulação ao lado para ver o poder do sistema.</p>
                  </div>
                ) : (
                  alertsList.map((alertItem) => (
                    <motion.div 
                      key={alertItem.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-1 text-left relative group hover:bg-white/10 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${
                          alertItem.type === 'card_bill' ? 'text-pink-400' :
                          alertItem.type === 'cancel_deadline' ? 'text-indigo-400' :
                          alertItem.type === 'morning_briefing' ? 'text-yellow-400' :
                          alertItem.type === 'checkin_contextual' ? 'text-emerald-400' : 'text-red-400'
                        }`}>
                          {alertItem.type === 'card_bill' ? 'Cartão / Booking' :
                           alertItem.type === 'cancel_deadline' ? 'Prazo Hotel' :
                           alertItem.type === 'morning_briefing' ? 'Briefing Matinal' :
                           alertItem.type === 'checkin_contextual' ? 'Contextual' : 'Fundo Emergência'}
                        </span>
                        <span className="text-[9px] text-slate-500">{alertItem.timestamp}</span>
                      </div>
                      <h6 className="text-[12px] font-semibold text-white">{alertItem.title}</h6>
                      <p className="text-[11px] text-slate-400 leading-normal">{alertItem.message}</p>
                    </motion.div>
                  ))
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-white/5 text-center flex items-center justify-center gap-1">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-[10px] text-slate-400">Push Local Engine de Sarah & Ramon está ativo e rodando.</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}

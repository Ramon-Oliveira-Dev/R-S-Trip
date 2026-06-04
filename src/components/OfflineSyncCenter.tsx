import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Wifi, WifiOff, CloudLightning, RefreshCw, CheckCircle2, 
  AlertTriangle, History, Info, Play, ShieldAlert, Sparkles, X, ChevronRight
} from 'lucide-react';
import { offlineSync, QueueItem, ConflictLog } from '../services/offlineSync';

export function OfflineSyncCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<{ isOnline: boolean; isSimulated: boolean; queueSize: number }>({
    isOnline: offlineSync.isOnline(),
    isSimulated: offlineSync.isSimulatedOffline(),
    queueSize: offlineSync.getQueue().length
  });
  
  const [conflictLogs, setConflictLogs] = useState<ConflictLog[]>([]);
  const [toastMessage, setToastMessage] = useState<ConflictLog | null>(null);

  useEffect(() => {
    // Initial fetch of logs
    setConflictLogs(offlineSync.getConflictLogs());

    const handleUpdate = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      setSyncStatus({
        isOnline: detail.isOnline,
        isSimulated: detail.isSimulated,
        queueSize: detail.queueSize
      });
      setConflictLogs(offlineSync.getConflictLogs());
    };

    const handleConflictDetected = (e: Event) => {
      const log = (e as CustomEvent).detail as ConflictLog;
      setConflictLogs(offlineSync.getConflictLogs());
      setToastMessage(log);
      setTimeout(() => {
        setToastMessage(prev => prev?.id === log.id ? null : prev);
      }, 5000);
    };

    const handleOpenSyncCenter = () => {
      setIsOpen(true);
    };

    window.addEventListener('rs-offline-sync-updated', handleUpdate);
    window.addEventListener('rs-conflict-detected', handleConflictDetected);
    window.addEventListener('rs-open-sync-center', handleOpenSyncCenter);

    return () => {
      window.removeEventListener('rs-offline-sync-updated', handleUpdate);
      window.removeEventListener('rs-conflict-detected', handleConflictDetected);
      window.removeEventListener('rs-open-sync-center', handleOpenSyncCenter);
    };
  }, []);

  const toggleSimulation = () => {
    const nextSimulated = !syncStatus.isSimulated;
    offlineSync.setSimulatedOffline(nextSimulated);
  };

  const handleManualSync = async () => {
    if (!syncStatus.isOnline) return;
    setIsSyncing(true);
    
    // Simulate natural sync latency for smooth feedback
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    try {
      const result = await offlineSync.syncQueue();
      // Dispatch update
      window.dispatchEvent(new CustomEvent('rs-offline-sync-updated', {
        detail: {
          isOnline: offlineSync.isOnline(),
          isSimulated: offlineSync.isSimulatedOffline(),
          queueSize: offlineSync.getQueue().length
        }
      }));
    } catch(e) {
      console.error(e);
    } finally {
      setIsSyncing(false);
    }
  };

  // Helper mock to simulate a quick multi-device conflict editing scenario
  const handleSimulateConflict = () => {
    // Create random items or edit activity conflict
    offlineSync.addConflictLog({
      itemTitle: "Jantar Romântico Imperial",
      type: 'lww_client_won',
      resolution: `LWW TIMESTAMPS: Ramón editou às ${new Date().toLocaleTimeString()} e Sarah editou às ${new Date(Date.now() - 30000).toLocaleTimeString()}. A versão mais recente de Ramón prevaleceu automaticamente sem corromper o roteiro.`
    });
  };

  const hasPendingItems = syncStatus.queueSize > 0;

  return (
    <>
      {/* Connection Conflict Toast banner dynamically */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, x: 100, y: 10 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, x: 50 }}
            className="fixed bottom-36 right-6 z-50 p-4 rounded-2xl bg-slate-900 border border-pink-500/45 shadow-[0_0_30px_rgba(236,72,153,0.3)] max-w-sm"
          >
            <div className="flex items-start gap-3">
              <div className="p-2 bg-pink-500/15 text-pink-400 rounded-xl">
                <Sparkles className="w-5 h-5 animate-spin-slow" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                  Conflito LWW Sincronizado!
                </h4>
                <p className="text-[10px] text-slate-350 leading-relaxed font-light">
                  {toastMessage.resolution}
                </p>
              </div>
              <button 
                onClick={() => setToastMessage(null)}
                className="text-white/40 hover:text-white shrink-0 p-1 rounded-full cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Drawer Dashboard Panel */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-end p-4 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-950/80"
              onClick={() => setIsOpen(false)}
            />

            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="relative w-full max-w-md h-[95vh] bg-slate-950/50 backdrop-blur-3xl border border-white/10 rounded-3xl overflow-hidden flex flex-col z-10 shadow-2xl"
            >
              {/* Internal Accent Ring */}
              <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/20 via-transparent to-pink-950/10 pointer-events-none" />

              {/* Header */}
              <div className="p-5 border-b border-white/5 bg-slate-900/30 flex items-center justify-between z-10 relative shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className={`p-2 rounded-xl ${syncStatus.isOnline ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-500'}`}>
                    {syncStatus.isOnline ? <Wifi className="w-5 h-5" /> : <WifiOff className="w-5 h-5 animate-pulse" />}
                  </div>
                  <div>
                    <h3 className="text-base font-semibold font-serif text-white">Central de Sincronização</h3>
                    <p className="text-[10px] text-slate-400">Status, Alterações Offline & LWW Conflitos</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-full hover:bg-white/10 text-white/50 hover:text-white transition-all cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="p-5 overflow-y-auto flex-1 space-y-6 z-10 relative scrollbar-none">
                
                {/* Simulated Airplane Flight Mode Control */}
                <div className="p-4 rounded-2.5xl bg-white/5 border border-white/5 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-extrabold text-indigo-350 uppercase tracking-widest block">
                      ✈️ Modo Avião (Simulador Offline)
                    </label>
                    <button 
                      onClick={toggleSimulation}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none cursor-pointer ${
                        syncStatus.isSimulated ? 'bg-pink-600' : 'bg-slate-700'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                          syncStatus.isSimulated ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-450 font-light leading-relaxed">
                    Ative para simular a viagem sem internet (metrô, avião, montanhas). Crie, edite ou exclua atividades à vontade! Suas alterações serão guardadas no cache local e reconciliadas quando reestabelecer o sinal.
                  </p>
                </div>

                {/* Status Panel */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex flex-col justify-between h-24">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Acesso Web</span>
                    <div>
                      <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${navigator.onLine ? 'bg-emerald-500 shadow-[0_0_6px_#10b981]' : 'bg-red-500'}`} />
                        {navigator.onLine ? "Sinal Online" : "Sem Conexão"}
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex flex-col justify-between h-24">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Fila de Sincronia</span>
                    <div>
                      <div className="text-lg font-mono font-bold text-white flex items-baseline gap-1">
                        {syncStatus.queueSize}
                        <span className="text-[10px] text-slate-400 font-light font-sans">alterações</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Queue Display & Synchronize Action */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-300 flex items-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5" /> Fila de Modificações Pendentes
                  </h4>
                  
                  {hasPendingItems ? (
                    <div className="space-y-2 max-h-40 overflow-y-auto scrollbar-thin scrollbar-thumb-white/5 scrollbar-track-transparent">
                      {offlineSync.getQueue().map((item, idx) => (
                        <div key={item.id} className="p-2.5 rounded-xl bg-slate-900/40 border border-white/5 flex items-center justify-between gap-3 text-xs">
                          <div className="space-y-0.5 min-w-0">
                            <span className="inline-block px-1.5 py-0.5 rounded bg-indigo-500/10 border border-indigo-550/20 text-indigo-300 text-[8px] font-bold uppercase tracking-wider">
                              {item.action.replace('_', ' ')}
                            </span>
                            <p className="text-[10px] text-slate-400 font-medium truncate">
                              ID: {item.payload.id || item.payload.tripId || "Perfil"}
                            </p>
                          </div>
                          <span className="text-[9px] text-white/30 shrink-0 font-mono">
                            {new Date(item.timestamp).toLocaleTimeString('pt-BR')}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 border border-dashed border-white/5 rounded-2xl text-[10px] text-slate-500 flex flex-col items-center justify-center gap-1">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400/60" />
                      Nenhuma alteração pendente. O diário está atualizado com a nuvem!
                    </div>
                  )}

                  {syncStatus.isOnline && hasPendingItems && (
                    <button
                      onClick={handleManualSync}
                      disabled={isSyncing}
                      className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-pink-600 to-indigo-600 text-white text-xs font-bold font-sans flex items-center justify-center gap-2 hover:from-pink-500 hover:to-indigo-500 active:scale-[0.99] transition-all cursor-pointer shadow-lg shadow-pink-600/10 disabled:opacity-40"
                    >
                      {isSyncing ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Armazenando na Nuvem...</span>
                        </>
                      ) : (
                        <>
                          <RefreshCw className="w-4 h-4" />
                          <span>Enviar Alterações Gravadas ({syncStatus.queueSize})</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* Scenario Tester Helper */}
                <div className="p-3.5 rounded-2xl bg-pink-500/5 border border-pink-500/15 flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold text-pink-300 block uppercase tracking-wide">Testador de Cenários</span>
                    <p className="text-[9px] text-slate-400 font-light">Gere um log mockado de resolução de conflitos simultâneo LWW para verificar o fluxo.</p>
                  </div>
                  <button 
                    onClick={handleSimulateConflict}
                    className="px-2.5 py-1.5 bg-pink-500/20 border border-pink-500/35 hover:bg-pink-500/30 text-pink-300 text-[10px] font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    Simular Conflito
                  </button>
                </div>

                {/* Conflict Log Section */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-300 flex items-center gap-2">
                      <History className="w-3.5 h-3.5" /> Histórico de Resolução de Conflitos
                    </h4>
                    {conflictLogs.length > 0 && (
                      <button 
                        onClick={() => {
                          offlineSync.clearConflictLogs();
                          setConflictLogs([]);
                        }}
                        className="text-[9px] text-indigo-400 font-bold hover:text-indigo-300 cursor-pointer"
                      >
                        Limpar log
                      </button>
                    )}
                  </div>

                  {conflictLogs.length > 0 ? (
                    <div className="space-y-2 max-h-48 overflow-y-auto scrollbar-thin scrollbar-thumb-white/5 scrollbar-track-transparent pr-1">
                      {conflictLogs.map(log => (
                        <div key={log.id} className="p-3 rounded-xl bg-white/[0.02] border border-white/5 space-y-1.5 text-[10px]">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-white truncate max-w-[200px]">{log.itemTitle}</span>
                            <span className={`px-1.5 py-0.2 rounded text-[7px] font-extrabold uppercase tracking-wide ${
                              log.type === 'lww_client_won' 
                                ? 'bg-emerald-500/10 border border-emerald-550/20 text-emerald-400' 
                                : log.type === 'lww_server_won' 
                                ? 'bg-amber-500/10 border border-amber-550/20 text-amber-400' 
                                : 'bg-blue-500/10 border border-blue-550/20 text-blue-400'
                            }`}>
                              {log.type === 'merge_success' ? 'Sincronizar' : 'LWW Resolvido'}
                            </span>
                          </div>
                          <p className="text-slate-400 font-light leading-relaxed">{log.resolution}</p>
                          <span className="text-[8px] text-white/20 block text-right font-mono">
                            {new Date(log.timestamp).toLocaleString('pt-BR')}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 border border-dashed border-white/5 rounded-2xl text-[9px] text-slate-500 flex flex-col items-center justify-center gap-1">
                      <ShieldAlert className="w-5 h-5 text-indigo-400/50" />
                      Histórico vazio. Conflitos detectados nas edições em voo de Ramón & Sarah serão logados aqui com suas resoluções LWW.
                    </div>
                  )}
                </div>

              </div>
              
              {/* Footer info banner */}
              <div className="p-4 border-t border-white/5 bg-slate-900/30 text-[9px] text-slate-400 font-light flex items-center gap-2 shrink-0">
                <Info className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span>Os timestamps de microssegundos em cada alteração evitam a colisão e garantem consistência impecável ao juntar o sinal do Wi-Fi do hotel.</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

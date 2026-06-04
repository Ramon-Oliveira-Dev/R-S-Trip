import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, MapPin, Send, Compass } from 'lucide-react';
import { AddressInput } from './AddressInput';

interface ManualTripModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (destination: string) => void;
}

export const ManualTripModal: React.FC<ManualTripModalProps> = ({ isOpen, onClose, onCreate }) => {
  const [destination, setDestination] = useState('');

  const handleCreate = () => {
    if (destination) {
      onCreate(destination);
      onClose();
      setDestination('');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/80"
          />
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className="relative w-full max-w-md bg-slate-950/40 border border-white/10 backdrop-blur-2xl rounded-3xl overflow-hidden flex flex-col z-10"
          >
            {/* Elegant Header */}
            <div className="flex justify-between items-center p-5 border-b border-white/5 bg-slate-900/30">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-600 to-sky-500 flex items-center justify-center border border-white/10 shadow-lg shadow-indigo-500/10">
                  <Compass className="w-5 h-5 text-white animate-spin-slow" />
                </div>
                <div>
                  <h2 className="text-lg font-serif text-white font-semibold">Criação Livre</h2>
                  <p className="text-[10px] text-slate-400">Monte seu roteiro do zero sem ajuda da IA</p>
                </div>
              </div>
              <button onClick={onClose} className="p-1.5 rounded-full hover:bg-white/10 text-white/50 hover:text-white transition-colors cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Inputs Body */}
            <div className="p-6 space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-indigo-300 uppercase tracking-widest block">Destino da Viagem</label>
                <div className="relative">
                  <AddressInput 
                    value={destination}
                    onChange={setDestination}
                    placeholder="Ex: Rio de Janeiro, Fernando de Noronha..."
                  />
                </div>
                <p className="text-[10px] text-slate-400 font-light pr-2">
                  Você iniciará um diário em branco de Ramón & Sarah, podendo criar quantos dias de roteiro com atividades individuais quiser.
                </p>
              </div>

              {/* Action row with matching glass properties */}
              <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-white/70 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleCreate}
                  disabled={!destination.trim()}
                  className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl text-xs font-bold text-white transition-all disabled:opacity-40 flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/10 cursor-pointer active:scale-95"
                >
                  Criar Roteiro <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

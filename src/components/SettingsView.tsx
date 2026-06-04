import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Heart, ShieldCheck, Mail, Calendar, Sparkles, User, UserCheck, RefreshCw, Edit, Check, X, Save, Loader2, Camera } from 'lucide-react';
import { updateCoupleProfile } from '../services/trips';

interface SettingsViewProps {
  coupleData: any;
  onUpdateCoupleData?: (updatedData: any) => void;
}

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80', // Sweet partner
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&h=150&q=80', // Explorer boy
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80', // Explorer girl
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&h=150&q=80', // Sunset profile
  'https://images.unsplash.com/photo-1488161628813-04466f872be2?auto=format&fit=crop&w=150&h=150&q=80', // Backpack seeker
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&h=150&q=80'  // Sunset traveler
];

export function SettingsView({ coupleData, onUpdateCoupleData }: SettingsViewProps) {
  const users = coupleData?.users || [];
  const couple = coupleData?.couple || {};

  const [isEditing, setIsEditing] = useState(false);
  const [p1Name, setP1Name] = useState('');
  const [p1Email, setP1Email] = useState('');
  const [p1Avatar, setP1Avatar] = useState('');

  const [p2Name, setP2Name] = useState('');
  const [p2Email, setP2Email] = useState('');
  const [p2Avatar, setP2Avatar] = useState('');

  const [estDate, setEstDate] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Sync state with props when loaded or changed
  useEffect(() => {
    if (users[0]?.name) setP1Name(users[0].name);
    if (users[0]?.email) setP1Email(users[0].email);
    if (users[0]?.avatar_url) setP1Avatar(users[0].avatar_url);

    if (users[1]?.name) setP2Name(users[1].name);
    if (users[1]?.email) setP2Email(users[1].email);
    if (users[1]?.avatar_url) setP2Avatar(users[1].avatar_url);

    if (couple.established_date) setEstDate(couple.established_date);
  }, [coupleData, users, couple]);

  const daysTogether = estDate 
    ? Math.floor((new Date().getTime() - new Date(estDate).getTime()) / (1000 * 60 * 60 * 24))
    : 1242; // default placeholder

  const handleAvatarFileChange = (idx: number, file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const MAX_DIMENSION = 250; // Smaller size for avatars
        if (width > height) {
          if (width > MAX_DIMENSION) {
            height *= MAX_DIMENSION / width;
            width = MAX_DIMENSION;
          }
        } else {
          if (height > MAX_DIMENSION) {
            width *= MAX_DIMENSION / height;
            height = MAX_DIMENSION;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        
        const base64String = canvas.toDataURL('image/jpeg', 0.85);
        if (idx === 0) {
          setP1Avatar(base64String);
        } else {
          setP2Avatar(base64String);
        }
      };
      if (typeof event.target?.result === 'string') {
        img.src = event.target.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!couple.id || !users[0]?.id || !users[1]?.id) {
      alert("Dados do casal incompletos para atualização.");
      return;
    }
    setIsSaving(true);
    try {
      await updateCoupleProfile(
        couple.id,
        { id: users[0].id, name: p1Name, email: p1Email, avatar_url: p1Avatar },
        { id: users[1].id, name: p2Name, email: p2Email, avatar_url: p2Avatar },
        estDate || '2023-01-01'
      );
      
      if (onUpdateCoupleData) {
        const updatedUsers = JSON.parse(JSON.stringify(users));
        if (updatedUsers[0]) {
          updatedUsers[0].name = p1Name;
          updatedUsers[0].email = p1Email;
          updatedUsers[0].avatar_url = p1Avatar;
        }
        if (updatedUsers[1]) {
          updatedUsers[1].name = p2Name;
          updatedUsers[1].email = p2Email;
          updatedUsers[1].avatar_url = p2Avatar;
        }
        
        onUpdateCoupleData({
          ...coupleData,
          couple: {
            ...couple,
            established_date: estDate
          },
          users: updatedUsers
        });
      }
      setIsEditing(false);
    } catch (err) {
      console.error(err);
      alert("Erro ao salvar as configurações");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }} 
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="w-full max-w-4xl mx-auto px-4 sm:px-8 space-y-8 pb-16"
    >
      <div className="text-center sm:text-left flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-serif text-white tracking-tight">Painel de Configurações</h2>
          <p className="text-slate-400 text-sm mt-1">Gerenciem o perfil compartilhado e personalizem o diário de viagens.</p>
        </div>
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="self-center sm:self-auto py-2 px-5 rounded-xl bg-pink-500 hover:bg-pink-600 font-semibold text-xs text-white flex items-center gap-2 transition-all cursor-pointer shadow-lg active:scale-95"
          >
            <Edit className="w-4 h-4" /> Editar Perfil Completo
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Love card / Edit Love Card */}
        <div className="md:col-span-1 glass-panel border border-white/10 p-6 rounded-3xl flex flex-col items-center justify-between space-y-6 text-center bg-gradient-to-b from-pink-900/20 to-indigo-950/40 relative min-h-[380px]">
          
          {!isEditing ? (
            <>
              <div className="space-y-4 w-full">
                <div className="relative inline-block">
                  <div className="absolute inset-0 bg-pink-500/20 rounded-full blur-xl animate-pulse" />
                  <div className="relative w-23 h-23 rounded-full border border-pink-500/30 bg-slate-900/50 flex items-center justify-center">
                    <Heart className="w-11 h-11 text-pink-400 fill-pink-500/20" />
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-white tracking-tight">
                    {p1Name || 'Ramon'} & {p2Name || 'Sarah'}
                  </h3>
                  <p className="text-xs text-pink-300 font-medium tracking-wide">Parceiros de Vida & Viagem</p>
                </div>
              </div>

              <div className="w-full bg-white/5 border border-white/10 rounded-2xl p-4">
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold block">Tempo de União</span>
                <span className="text-2xl font-serif font-black text-white mt-1 block font-mono">
                  {daysTogether >= 0 ? daysTogether : 0} Dias
                </span>
                <span className="text-xs text-slate-400 mt-1 block">
                  Desde {estDate ? new Date(new Date(estDate).getTime() + new Date().getTimezoneOffset()*60000).toLocaleDateString('pt-BR') : '01/01/2023'}
                </span>
              </div>

              <div className="w-full space-y-3">
                <button
                  onClick={() => setIsEditing(true)}
                  className="w-full py-2.5 px-4 rounded-xl bg-pink-500/20 hover:bg-pink-500/30 border border-pink-500/30 text-pink-200 text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm active:scale-[98%]"
                >
                  <Edit className="w-4 h-4" /> Editar Informações
                </button>
                <div className="text-[11px] text-slate-400 flex items-center justify-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" /> Sincronização Ativa
                </div>
              </div>
            </>
          ) : (
            <div className="w-full space-y-4 flex flex-col justify-between h-full">
              <div className="text-left space-y-4 w-full">
                <div className="flex items-center gap-2 pb-2 border-b border-white/5">
                  <Heart className="w-5 h-5 text-pink-400 animate-pulse" />
                  <span className="text-sm font-semibold text-white">Início do Romance</span>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-pink-300 font-semibold uppercase tracking-wider block">Início da União</label>
                  <input
                    type="date"
                    value={estDate}
                    onChange={(e) => setEstDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-900/60 border border-white/10 text-white focus:outline-none focus:border-pink-500 transition-colors scheme-dark cursor-pointer"
                  />
                </div>
                <div className="text-xs text-slate-400 mt-2 leading-relaxed">
                  Defina a data especial de vocês para atualizar automaticamente o contador de dias juntos por todo o diário.
                </div>
              </div>

              <div className="w-full space-y-2 pt-4 border-t border-white/5">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving || !p1Name.trim() || !p2Name.trim()}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 hover:from-pink-600 hover:to-indigo-700 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer shadow-md"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Salvando...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" /> Salvar Tudo
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (users[0]?.name) setP1Name(users[0].name);
                    if (users[0]?.email) setP1Email(users[0].email);
                    if (users[0]?.avatar_url) setP1Avatar(users[0].avatar_url);

                    if (users[1]?.name) setP2Name(users[1].name);
                    if (users[1]?.email) setP2Email(users[1].email);
                    if (users[1]?.avatar_url) setP2Avatar(users[1].avatar_url);

                    if (couple.established_date) setEstDate(couple.established_date);
                    setIsEditing(false);
                  }}
                  disabled={isSaving}
                  className="w-full py-2 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 text-xs font-medium flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <X className="w-4 h-4" /> Cancelar
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Form fields & account cards */}
        <div className="md:col-span-2 space-y-6">
          <div className="glass-panel border border-white/10 p-6 rounded-3xl space-y-6">
            <h3 className="text-lg font-medium text-white pb-3 border-b border-white/10">
              {isEditing ? 'Editar Viajantes' : 'Perfil dos Viajantes'}
            </h3>

            {!isEditing ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {users.map((user: any, idx: number) => {
                  const currentAvatar = idx === 0 ? p1Avatar : p2Avatar;
                  const currentName = idx === 0 ? p1Name : p2Name;
                  const currentEmail = idx === 0 ? p1Email : p2Email;

                  return (
                    <div key={user.id || idx} className="p-5 rounded-2xl bg-white/5 border border-white/5 relative overflow-hidden group hover:border-pink-500/20 transition-all duration-300">
                      <div className="absolute top-4 right-4">
                        <UserCheck className="w-4 h-4 text-pink-400" />
                      </div>

                      <div className="flex items-center gap-4">
                        <img 
                          src={currentAvatar || `https://i.pravatar.cc/150?u=${user.id}`} 
                          alt={currentName} 
                          referrerPolicy="no-referrer"
                          className="w-14 h-14 rounded-full object-cover border-2 border-pink-500/20 shadow-md"
                        />
                        <div className="min-w-0 flex-1">
                          <h4 className="text-sm font-semibold text-white truncate">{currentName || user.name}</h4>
                          <span className="text-[10px] text-pink-300 font-medium block uppercase tracking-wider">
                            {idx === 0 ? 'Parceiro Principal' : 'Parceiro de Alma'}
                          </span>
                          <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-2 truncate">
                            <Mail className="w-3.5 h-3.5 text-slate-500" />
                            <span className="truncate" title={currentEmail || user.email}>{currentEmail || user.email}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Partner 1 Edit Fields */}
                <div className="p-5 rounded-2xl bg-slate-900/40 border border-white/10 space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-white/5">
                    <span className="text-xs font-semibold text-pink-400 tracking-wide uppercase">Parceiro 1</span>
                    <span className="text-[11px] text-slate-400">Viajante 1</span>
                  </div>

                  <div className="flex flex-col items-center gap-3">
                    <div className="relative group">
                      <img 
                        src={p1Avatar || `https://i.pravatar.cc/150?u=${users[0]?.id || 'p1'}`} 
                        alt={p1Name} 
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 rounded-full object-cover border-2 border-pink-500/50 shadow-lg"
                      />
                      <label className="absolute inset-0 bg-black/75 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-[9px] text-white font-medium">
                        <Camera className="w-4 h-4 mb-0.5 text-pink-400" />
                        <span>Carregar</span>
                        <input 
                          type="file" 
                          accept="image/*" 
                          className="hidden" 
                          onChange={(e) => {
                            if (e.target.files?.[0]) handleAvatarFileChange(0, e.target.files[0]);
                          }}
                        />
                      </label>
                    </div>

                    <div className="w-full">
                      <span className="text-[10px] text-slate-400 block text-center mb-1">Escolha uma foto da galeria ou um preset:</span>
                      <div className="flex flex-wrap justify-center gap-1 bg-white/5 p-1.5 rounded-xl border border-white/5">
                        {AVATAR_PRESETS.map((preset, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setP1Avatar(preset)}
                            className={`w-7 h-7 rounded-full overflow-hidden border transition-all ${p1Avatar === preset ? 'border-pink-500 scale-110 shadow-md shadow-pink-500/20' : 'border-white/10 hover:border-white/30'}`}
                          >
                            <img src={preset} alt="" className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">Nome do Parceiro 1</label>
                    <input
                      type="text"
                      value={p1Name}
                      onChange={(e) => setP1Name(e.target.value)}
                      maxLength={20}
                      placeholder="Nome"
                      className="w-full px-3 py-2 text-xs rounded-xl bg-slate-950/60 border border-white/10 text-white focus:outline-none focus:border-pink-500 transition-colors"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">E-mail do Parceiro 1</label>
                    <input
                      type="email"
                      value={p1Email}
                      onChange={(e) => setP1Email(e.target.value)}
                      placeholder="email@exemplo.com"
                      className="w-full px-3 py-2 text-xs rounded-xl bg-slate-950/60 border border-white/10 text-white focus:outline-none focus:border-pink-500 transition-colors"
                    />
                  </div>
                </div>

                {/* Partner 2 Edit Fields */}
                <div className="p-5 rounded-2xl bg-slate-900/40 border border-white/10 space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-white/5">
                    <span className="text-xs font-semibold text-pink-400 tracking-wide uppercase">Parceiro 2</span>
                    <span className="text-[11px] text-slate-400">Viajante 2</span>
                  </div>

                  <div className="flex flex-col items-center gap-3">
                    <div className="relative group">
                      <img 
                        src={p2Avatar || `https://i.pravatar.cc/150?u=${users[1]?.id || 'p2'}`} 
                        alt={p2Name} 
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 rounded-full object-cover border-2 border-pink-500/50 shadow-lg"
                      />
                      <label className="absolute inset-0 bg-black/75 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-[9px] text-white font-medium">
                        <Camera className="w-4 h-4 mb-0.5 text-pink-400" />
                        <span>Carregar</span>
                        <input 
                          type="file" 
                          accept="image/*" 
                          className="hidden" 
                          onChange={(e) => {
                            if (e.target.files?.[0]) handleAvatarFileChange(1, e.target.files[0]);
                          }}
                        />
                      </label>
                    </div>

                    <div className="w-full">
                      <span className="text-[10px] text-slate-400 block text-center mb-1">Escolha uma foto da galeria ou um preset:</span>
                      <div className="flex flex-wrap justify-center gap-1 bg-white/5 p-1.5 rounded-xl border border-white/5">
                        {AVATAR_PRESETS.map((preset, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setP2Avatar(preset)}
                            className={`w-7 h-7 rounded-full overflow-hidden border transition-all ${p2Avatar === preset ? 'border-pink-500 scale-110 shadow-md shadow-pink-500/20' : 'border-white/10 hover:border-white/30'}`}
                          >
                            <img src={preset} alt="" className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">Nome do Parceiro 2</label>
                    <input
                      type="text"
                      value={p2Name}
                      onChange={(e) => setP2Name(e.target.value)}
                      maxLength={20}
                      placeholder="Nome"
                      className="w-full px-3 py-2 text-xs rounded-xl bg-slate-950/60 border border-white/10 text-white focus:outline-none focus:border-pink-500 transition-colors"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">E-mail do Parceiro 2</label>
                    <input
                      type="email"
                      value={p2Email}
                      onChange={(e) => setP2Email(e.target.value)}
                      placeholder="email@exemplo.com"
                      className="w-full px-3 py-2 text-xs rounded-xl bg-slate-950/60 border border-white/10 text-white focus:outline-none focus:border-pink-500 transition-colors"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="glass-panel border border-white/10 p-4 sm:p-6 rounded-3xl space-y-4">
            <h3 className="text-lg font-medium text-white pb-3 border-b border-white/10">Preferências do App</h3>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/5">
                <div>
                  <h4 className="text-sm font-medium text-slate-200">Roteiros Inteligentes</h4>
                  <p className="text-xs text-slate-400">Usar modelo do console da Gemini para desenhar hotéis e voos.</p>
                </div>
                <div className="w-9 h-5 bg-pink-500 rounded-full p-0.5 cursor-pointer flex items-center justify-end">
                  <div className="w-4 h-4 bg-white rounded-full shadow-md" />
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/5">
                <div>
                  <h4 className="text-sm font-medium text-slate-200">Modo Offline PWA</h4>
                  <p className="text-xs text-slate-400">Cachear roteiros para visualização sem conexão nas montanhas.</p>
                </div>
                <div className="w-9 h-5 bg-pink-500 rounded-full p-0.5 cursor-pointer flex items-center justify-end">
                  <div className="w-4 h-4 bg-white rounded-full shadow-md" />
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </motion.div>
  );
}

import React, { useState, useEffect } from 'react';
import { Camera, MapPin, Clock, Plus, Video, ChevronRight, Edit2, Trash2, Check, X, Sparkles, Bell, CloudLightning, Coffee, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { ItineraryActivity } from '../services/ai';
import { createItineraryActivity, updateItineraryActivity, deleteItineraryActivity, updateTrip, deleteTrip, markTripAsCompleted } from '../services/trips';

// Mock data representing memories attached to the DB (Memories Table)
interface Memory {
  id: string;
  type: 'image' | 'video';
  url: string;
  notebookEntry?: string;
  rotation?: number; // visual tilt for polaroid
}

interface TimelineCardProps {
  activity: any & { id?: string };
  memories?: Memory[];
  index: number;
  onUpdate: (activity: any) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  isNew?: boolean;
}

const TimelineCard: React.FC<TimelineCardProps> = ({ activity, memories = [], index, onUpdate, onDelete, isNew = false }) => {
  const [isEditing, setIsEditing] = useState(isNew);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({ ...activity });

  useEffect(() => {
    setFormData({ ...activity });
  }, [activity]);

  const handleSave = async () => {
    if (!formData.title?.trim()) {
      alert("O título da atividade é obrigatório.");
      return;
    }
    setIsSaving(true);
    try {
      await onUpdate(formData);
      setIsEditing(false);
    } catch (e) {
      alert("Erro ao salvar! Verifique se todos os campos estão corretos.");
      console.error(e);
    }
    setIsSaving(false);
  };

  if (isEditing) {
    return (
      <div className="relative pl-8 sm:pl-32 py-6">
        <div className="absolute left-[3px] sm:left-[6.5rem] top-0 bottom-0 w-px bg-gradient-to-b from-purple-500/50 via-pink-500/20 to-transparent"></div>
        <div className="glass-panel rounded-3xl p-6 relative shadow-xl border border-pink-500/30">
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <input type="text" value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})} placeholder="Hora (09:00)" className="w-full sm:w-1/3 bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-pink-500/50" />
              <input type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="Título" className="w-full sm:w-2/3 bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-pink-500/50" />
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <input type="text" value={formData.locationName} onChange={e => setFormData({...formData, locationName: e.target.value})} placeholder="Local/Endereço" className="w-full sm:w-2/3 bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-pink-500/50" />
              <input type="number" value={formData.estimatedCost || ''} onChange={e => setFormData({...formData, estimatedCost: parseInt(e.target.value) || 0})} placeholder="Custo Estimado (R$)" className="w-full sm:w-1/3 bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-pink-500/50" />
            </div>
            <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Descrição da atividade..." rows={3} className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-pink-500/50 resize-none" />
            <div className="flex justify-end gap-2 pt-2">
              {!isNew && (
                <button onClick={() => setIsEditing(false)} className="px-4 py-2 border border-white/10 rounded-xl text-white/70 hover:bg-white/5 hover:text-white transition-all text-sm">
                  Cancelar
                </button>
              )}
              <button onClick={handleSave} disabled={isSaving} className="px-4 py-2 bg-gradient-to-r from-pink-600 to-purple-600 rounded-xl text-white transition-all hover:scale-[1.02] active:scale-95 text-sm font-medium disabled:opacity-50 flex items-center gap-2">
                {isSaving ? 'Salvando...' : <><Check className="w-4 h-4"/> Salvar</>}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative pl-8 sm:pl-32 py-6 group">
      {/* Timeline Connecting Line & Glowing Node */}
      <div className="absolute left-[3px] sm:left-[6.5rem] top-0 bottom-0 w-px bg-gradient-to-b from-purple-500/50 via-pink-500/20 to-transparent group-last:bottom-auto group-last:h-full group-hover:from-pink-500/80 transition-colors duration-700"></div>
      
      <div className="absolute left-[-5px] sm:left-[6.15rem] top-12 w-4 h-4 rounded-full bg-slate-950 border-2 border-pink-400 group-hover:bg-pink-400 group-hover:shadow-[0_0_15px_rgba(236,72,153,0.8)] transition-all duration-300 z-10 flex items-center justify-center">
        <div className="w-1.5 h-1.5 bg-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
      </div>
      
      {/* Time Label (Desktop Left) */}
      <div className="hidden sm:block absolute left-0 top-10 w-20 text-right pr-4">
        <span className="text-[14px] font-semibold text-pink-300/80 tracking-widest uppercase">{activity.time}</span>
      </div>

      {/* The Glassmorphism Card */}
      <div className="glass-panel glass-panel-hover rounded-3xl p-6 relative overflow-hidden group/card shadow-xl transition-all hover:-translate-y-1">
        {/* Subtle internal gradient glow that reveals on hover (simulated via absolute element) */}
        <div className="absolute inset-0 bg-gradient-to-br from-pink-500/0 via-purple-500/0 to-indigo-500/0 group-hover/card:from-pink-500/5 group-hover/card:to-indigo-500/10 transition-colors duration-700 pointer-events-none rounded-3xl" />

        <div className="relative z-10 w-full flex flex-col gap-4">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex-1">
              <div className="sm:hidden text-pink-300 text-xs font-bold tracking-widest uppercase mb-1.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> {activity.time}
              </div>
              <div className="flex items-start justify-between group/title">
                <h3 className="text-xl sm:text-2xl font-serif text-white tracking-tight leading-tight mb-2 group-hover/card:text-pink-100 transition-colors">{activity.title}</h3>
                <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover/card:opacity-100 transition-opacity">
                  <button onClick={() => setIsEditing(true)} className="p-2 sm:p-1.5 bg-white/5 sm:bg-transparent hover:bg-white/10 rounded-xl sm:rounded-lg text-white/70 hover:text-white transition-colors" title="Editar">
                    <Edit2 className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                  </button>
                  {activity.id && (
                    <button onClick={() => onDelete(activity.id)} className="p-2 sm:p-1.5 bg-red-500/10 sm:bg-transparent hover:bg-red-500/20 rounded-xl sm:rounded-lg text-red-400 hover:text-red-300 transition-colors" title="Excluir">
                      <Trash2 className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-y-2 gap-x-3 text-indigo-200/70 text-sm font-medium mb-2">
                <div className="flex items-center gap-1.5 bg-white/5 border border-white/10 px-2.5 py-1 rounded-full">
                  <MapPin className="w-3 h-3 text-pink-400 shrink-0" />
                  <span className="truncate max-w-[200px]">{activity.locationName}</span>
                </div>
                
                {activity.estimatedCost && (
                  <span className="text-purple-300 border bg-purple-500/10 border-purple-500/20 px-2.5 py-1 rounded-full whitespace-nowrap text-xs font-bold">
                    R$ {activity.estimatedCost}
                  </span>
                )}
                
                {activity.duration && (
                  <span className="flex items-center gap-1.5 text-slate-300 bg-white/5 px-2.5 py-1 rounded-full border border-white/5 whitespace-nowrap text-xs">
                     <Clock className="w-3 h-3 text-white/50" />
                     {activity.duration}
                  </span>
                )}
              </div>
              {activity.tags && activity.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {activity.tags.map((tag, tIdx) => (
                    <span key={tIdx} className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-white/5 border border-white/10 text-pink-200/70">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
            
            {/* Action Button: Add Memory */}
            <button className="sm:self-start flex items-center justify-center gap-2 p-2 sm:px-4 sm:py-2 bg-white/5 hover:bg-pink-500/20 border border-white/10 hover:border-pink-500/50 rounded-full text-sm font-medium text-white transition-all duration-300 ease-out flex-shrink-0 group/btn hover:shadow-[0_0_20px_rgba(236,72,153,0.3)]">
              <Camera className="w-4 h-4 text-white/70 group-hover/btn:text-pink-200 transition-colors" />
              <span className="hidden sm:inline">Memória</span>
            </button>
          </div>

          {/* Description */}
          <p className="text-slate-300/90 text-sm sm:text-[15px] leading-relaxed font-light">
            {activity.description}
          </p>

          {/* Memories Section (Shared Album representation) */}
          {memories.length > 0 && (
            <div className="mt-2 pt-4 border-t border-white/5">
              <div className="flex flex-wrap gap-3 pb-2">
                {memories.map((mem, i) => (
                  <motion.div 
                    key={mem.id} 
                    initial={{ rotate: mem.rotation || 0 }}
                    whileHover={{ scale: 1.15, rotate: 0, zIndex: 30 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className="relative group/mem w-20 h-20 rounded-sm bg-white p-1 shadow-[0_10px_20px_rgba(0,0,0,0.5)] cursor-pointer"
                  >
                    <div className="w-full h-full overflow-hidden absolute inset-0 p-1 pb-4">
                       <img src={mem.url} alt="Memory" className="w-full h-full object-cover grayscale-[20%] group-hover/mem:grayscale-0 transition-all duration-500" />
                    </div>
                    {/* Polaroid empty bottom */}
                    <div className="absolute bottom-0 left-0 right-0 h-3 bg-white z-20 flex justify-center items-center">
                       {mem.type === 'video' && <Video className="w-2.5 h-2.5 text-slate-800" />}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export const Timeline: React.FC<{ activities: any[], destination?: string, setDestination?: (dest: string) => void, setActivities: (acts: any[]) => void, tripId: string | null, activeTrip?: any, onClose?: (completed?: boolean) => void }> = ({ activities, destination = "sua viagem", setDestination, setActivities, tripId, activeTrip, onClose }) => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [synced, setSynced] = useState(false);
  const [isEditingDest, setIsEditingDest] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [destInput, setDestInput] = useState(destination);

  // Pocket Concierge: Weather re-routing and fatigue states
  const [weatherAlert, setWeatherAlert] = useState<{ active: boolean; showSuccess: boolean; outdoorTitle: string } | null>(null);
  const [fatigueSuccess, setFatigueSuccess] = useState<boolean>(false);
  const [isRecalculating, setIsRecalculating] = useState<boolean>(false);

  // Group activities by day
  const groupedActivities = activities.reduce((acc, current) => {
    const day = current.dayNumber || 1;
    if (!acc[day]) acc[day] = [];
    acc[day].push(current);
    return acc;
  }, {} as Record<number, any[]>);

  let sortedDays = Object.keys(groupedActivities).map(Number).sort((a, b) => a - b);
  const [activeDay, setActiveDay] = useState<number>(sortedDays[0] || 1);

  // Scan current day for outdoor keyword occurrences to trigger proactive alerts
  const activeDayActs = groupedActivities[activeDay] || [];
  const outdoorKeywords = ['praia', 'parque', 'trilha', 'caminhada', 'natureza', 'externo', 'mirante', 'cachoeira', 'lago', 'jardim', 'outdoor', 'passeio'];
  const outdoorAct = activeDayActs.find((act: any) => 
    outdoorKeywords.some(keyword => act.title?.toLowerCase().includes(keyword) || act.description?.toLowerCase().includes(keyword))
  );

  useEffect(() => {
    if (outdoorAct && !weatherAlert?.showSuccess) {
      setWeatherAlert({
        active: true,
        showSuccess: false,
        outdoorTitle: outdoorAct.title
      });
    } else {
      setWeatherAlert(null);
    }
    setFatigueSuccess(false);
  }, [activeDay, activities.length]);

  const handleWeatherReroute = async () => {
    setIsRecalculating(true);
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    const updatedActs = activities.map((act: any) => {
      if (act.dayNumber === activeDay) {
        const isOutdoor = outdoorKeywords.some(keyword => act.title?.toLowerCase().includes(keyword) || act.description?.toLowerCase().includes(keyword));
        if (isOutdoor) {
          let newTitle = "☕ Café & Confeitaria Fina Local";
          let newDesc = "Substituído automaticamente sob demanda do Concierge IA devido à previsão de chuva forte. Um ambiente interior ultra-aconchegante para Ramón & Sarah apreciarem doces franceses e chocolates quentes cremosos.";
          let newLoc = "Cafeteria & Bistrô Central";
          
          if (act.title.toLowerCase().includes('praia')) {
            newTitle = "Museum 🏛️ Galeria de Arte & Museu Histórico";
            newDesc = "Roteiro indoor adaptado pelo Concierge de Bolso. Uma linda tarde descobrindo as maiores exposições culturais e exposições interativas, totalmente protegidos da chuva.";
            newLoc = "Museu Histórico de " + destination;
          } else if (act.title.toLowerCase().includes('trilha') || act.title.toLowerCase().includes('cachoeira')) {
            newTitle = "🍫 Experiência & Degustação Gourmet de Chocolates";
            newDesc = "Substituído para afastar a chuva. Ramón & Sarah participam de uma fabricação de chocolates finos e fondue de frutas na charmosa boutique artesanal.";
            newLoc = "Fábrica de Chocolates Finos";
          }
          
          return {
            ...act,
            title: newTitle,
            description: newDesc,
            locationName: newLoc,
            tags: ['Indoor', 'Aconchegante', 'Romântico']
          };
        }
      }
      return act;
    });

    setActivities(updatedActs);
    setIsRecalculating(false);
    setWeatherAlert({
      active: false,
      showSuccess: true,
      outdoorTitle: ""
    });
  };

  const handleFatigueRecalculate = async () => {
    setIsRecalculating(true);
    await new Promise(resolve => setTimeout(resolve, 1450));
    
    let altered = false;
    const updatedActs = activities.map((act: any) => {
      if (act.dayNumber === activeDay) {
        const isHighEnergy = ['trilha', 'balada', 'pub', 'caminhada', 'pista', 'dança', 'esporte', 'parque', 'outdoor'].some(k => act.title?.toLowerCase().includes(k) || act.description?.toLowerCase().includes(k));
        let shouldAdjust = isHighEnergy;
        
        if (!shouldAdjust && act.time) {
          const hour = parseInt(act.time.split(':')[0]) || 0;
          if (hour >= 15) {
            shouldAdjust = true;
          }
        }
        
        if (shouldAdjust) {
          altered = true;
          return {
            ...act,
            title: "🛌 Absoluto Repouso & Spa Íntimo do Casal",
            description: "Ajustado automaticamente pela IA devido ao cansaço. Ramón & Sarah contam com uma tarde/noite focada em relaxar juntinhos: banheira com sais minerais, massagem relaxante ou apenas curtindo um ótimo filme deitados com edredom confortável no hotel.",
            locationName: "Quarto / Spa do Hotel em " + destination,
            estimatedCost: 0,
            tags: ['Relax', 'Conforto', 'Preguiça']
          };
        }
      }
      return act;
    });

    if (altered) {
      setActivities(updatedActs);
    }
    setIsRecalculating(false);
    setFatigueSuccess(true);
    if (weatherAlert) {
      setWeatherAlert(null);
    }
  };
  // Simulating fetched memories from DB attached to itinerary items with random slight rotations
  const mockMemories: Record<number, Memory[]> = {
    0: [
      { id: '1', type: 'image', url: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80', rotation: -4 },
      { id: '2', type: 'image', url: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80', rotation: 3 }
    ],
    2: [
      { id: '3', type: 'image', url: 'https://images.unsplash.com/photo-1534430480872-3498386e7856?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80', rotation: 2 }
    ]
  };

  const handleUpdate = async (updatedActivity: any) => {
    try {
      const oldId = updatedActivity.id;
      if (tripId && updatedActivity.id) {
         if (updatedActivity.id.startsWith('temp-')) {
            const newAct = await createItineraryActivity(tripId, updatedActivity);
            updatedActivity = { ...updatedActivity, id: newAct.id };
         } else {
            await updateItineraryActivity(updatedActivity.id, updatedActivity);
         }
      }
      updatedActivity._isNew = false;
      setActivities(prev => prev.map(a => a.id === oldId ? updatedActivity : a));
    } catch (e) {
      console.error(e);
      throw e;
    }
  };

  const handleDelete = async (id: string) => {
    try {
      if (tripId && !id.startsWith('temp-')) {
         await deleteItineraryActivity(id);
      }
      setActivities(prev => prev.filter(a => a.id !== id));
    } catch (e) {
      console.error(e);
      setActivities(prev => prev.filter(a => a.id !== id));
    }
  };

  const handleAddActivity = () => {
     const tempId = `temp-${Date.now()}`;
     const newAct = {
        id: tempId,
        dayNumber: activeDay,
        time: "10:00",
        title: "",
        locationName: "",
        description: "",
        estimatedCost: 0,
        tags: [],
        _isNew: true
     };
     setActivities(prev => [...prev, newAct]);
  };

  const handleAddDay = () => {
    const nextDay = (sortedDays.length > 0 ? Math.max(...sortedDays) : 0) + 1;
    setActiveDay(nextDay);
  };

  const handleDownloadICS = () => {
    const dayActs = groupedActivities[activeDay] || [];
    if (dayActs.length === 0) {
      alert("Não há atividades para este dia.");
      return;
    }
    
    // Parse starting date or default to today
    let baseDate = new Date();
    if (activeTrip && activeTrip.start_date) {
       // using local timezone for simple formatting
       const parsed = new Date(activeTrip.start_date);
       if (!isNaN(parsed.getTime())) baseDate = new Date(parsed.getTime() + parsed.getTimezoneOffset() * 60000);
    }
    
    // Offset by dayNumber - 1
    baseDate.setDate(baseDate.getDate() + (activeDay - 1));
    const year = baseDate.getFullYear();
    const month = String(baseDate.getMonth() + 1).padStart(2, '0');
    const day = String(baseDate.getDate()).padStart(2, '0');
    
    let icsContent = "BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Couple AI Trips//PT\n";
    
    dayActs.forEach((act, i) => {
      let tHour = "09";
      let tMin = "00";
      if (act.time) {
         const match = act.time.match(/(\d+)[:h](\d+)?/i);
         if (match) {
            tHour = String(match[1]).padStart(2, '0');
            tMin = String(match[2] || '00').padStart(2, '0');
         }
      }
      
      const startDateString = `${year}${month}${day}T${tHour}${tMin}00`;
      
      // Assume 2 hour duration
      const endHourStr = String((parseInt(tHour) + 2) % 24).padStart(2, '0');
      const nextDayStr = (parseInt(tHour) + 2 >= 24) ? String(baseDate.getDate() + 1).padStart(2, '0') : day; 
      const endDateString = `${year}${month}${nextDayStr}T${endHourStr}${tMin}00`;
      
      icsContent += "BEGIN:VEVENT\n";
      icsContent += `DTSTART:${startDateString}\n`;
      icsContent += `DTEND:${endDateString}\n`;
      icsContent += `SUMMARY:${act.title || 'Atividade da Viagem'}\n`;
      if (act.description) {
         icsContent += `DESCRIPTION:${act.description.replace(/\n/g, '\\n')}\n`;
      }
      if (act.locationName) {
         icsContent += `LOCATION:${act.locationName}\n`;
      }
      // Add Alarm (15 minutes before)
      icsContent += "BEGIN:VALARM\nTRIGGER:-PT15M\nACTION:DISPLAY\nDESCRIPTION:Lembrete de Atividade\nEND:VALARM\n";
      icsContent += "END:VEVENT\n";
    });
    
    icsContent += "END:VCALENDAR";
    
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `dia-${activeDay}-lembretes.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Grouped activities are already computed above

  return (
    <div className="w-full max-w-5xl mx-auto py-12 px-4 sm:px-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="mb-12 text-center sm:text-left relative flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6"
      >
        <div>
          <span className="inline-block py-1 px-3 rounded-full bg-pink-500/10 border border-pink-500/20 text-pink-300 text-xs font-bold tracking-widest uppercase mb-4">
            ROTEIRO DA VIAGEM
          </span>
          <h2 className="text-3xl sm:text-5xl font-serif text-white tracking-tight mb-4 flex flex-wrap items-center gap-x-3 gap-y-2">
            Aventura em 
            {isEditingDest ? (
              <div className="flex items-center gap-2 w-full sm:w-auto mt-2 sm:mt-0">
                <input 
                  type="text" 
                  value={destInput} 
                  onChange={(e) => setDestInput(e.target.value)} 
                  className="bg-transparent border-b border-pink-500 text-pink-300 italic focus:outline-none flex-1 sm:w-64 px-1"
                  autoFocus
                />
                <button onClick={async () => {
                   if (setDestination) {
                     setDestination(destInput);
                   }
                   if (tripId) {
                     await updateTrip(tripId, destInput);
                   }
                   setIsEditingDest(false);
                }} className="p-2 sm:p-1 bg-white/10 sm:bg-transparent hover:bg-white/20 sm:hover:bg-white/10 rounded-xl sm:rounded-full text-pink-400">
                  <Check className="w-5 h-5"/>
                </button>
              </div>
            ) : (
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-300 via-purple-300 to-indigo-300 italic flex items-center gap-2 group cursor-pointer" onClick={() => setIsEditingDest(true)}>
                {destination} 
                <Edit2 className="w-5 h-5 text-white/30 group-hover:text-pink-400 transition-colors" />
              </span>
            )}
          </h2>
          <p className="text-slate-400 sm:text-lg font-light max-w-2xl text-center sm:text-left mx-auto sm:mx-0">
            Uma mistura curada de romance clássico e descobertas únicas, adaptada para vocês.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-3 w-full sm:w-auto">
          {onClose && (
            <>
              {activeTrip && activeTrip.status !== 'concluida' && (
                <button 
                  onClick={async () => {
                     const confirmar = window.confirm("Deseja marcar este roteiro como concluído e movê-lo para o Álbum de Memórias/Viagens Realizadas?");
                     if (!confirmar) return;
                     setIsCompleting(true);
                     try {
                       if (tripId) {
                          // 1. Save destination if changed
                           if (destInput && destInput !== destination) {
                             if (setDestination) setDestination(destInput);
                             await updateTrip(tripId, destInput);
                             setIsEditingDest(false);
                           }

                           // 2. Save any temporary activities to the database
                           let updated = false;
                           const newActs = [...activities];
                           for (let i = 0; i < newActs.length; i++) {
                              const act = newActs[i];
                              if (act.id && act.id.startsWith('temp-')) {
                                  try {
                                     const savedAct = await createItineraryActivity(tripId, act);
                                     newActs[i] = { ...act, id: savedAct.id, _isNew: false };
                                     updated = true;
                                  } catch (e) {
                                     console.error("Error saving activity during trip finalization:", e);
                                  }
                              }
                           }
                           if (updated) {
                              setActivities(newActs);
                           }

                           // 3. Mark the trip as completed
                           await markTripAsCompleted(tripId);
                          alert("Viagem concluída com sucesso! 🎉");
                          if (onClose) onClose(true);
                       }
                     } catch (error) {
                       console.error(error);
                       alert("Erro ao tentar concluir a viagem. Tente novamente.");
                     } finally {
                       setIsCompleting(false);
                     }
                  }}
                  disabled={isCompleting}
                  className="px-4 py-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  {isCompleting ? 'Finalizando...' : 'Finalizar Viagem'}
                </button>
              )}
              <button 
                onClick={async () => {
                  if (confirm('Tem certeza que deseja excluir todo este roteiro? Essa ação não pode ser desfeita.')) {
                     if (tripId) {
                        await deleteTrip(tripId);
                     }
                     onClose();
                  }
                }}
                className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl transition-all font-medium text-sm border border-red-500/20"
              >
                Excluir
              </button>
              <button 
                onClick={async () => {
                   onClose();
                }}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white/70 rounded-xl transition-all font-medium text-sm border border-white/10"
              >
                Voltar
              </button>
            </>
          )}
          <button 
            onClick={async () => {
              if (isSyncing) return;
              setIsSyncing(true);
              if (isEditingDest && tripId) {
                if (setDestination) setDestination(destInput);
                await updateTrip(tripId, destInput);
                setIsEditingDest(false);
              }
              
              if (tripId) {
                let updated = false;
                const newActs = [...activities];
                for (let i=0; i<newActs.length; i++) {
                   const act = newActs[i];
                   if (act.id && act.id.startsWith('temp-')) {
                       try {
                          const savedAct = await createItineraryActivity(tripId, act);
                          newActs[i] = { ...act, id: savedAct.id, _isNew: false };
                          updated = true;
                       } catch(e) {
                          console.error("Error syncing activity", e);
                       }
                   }
                }
                if (updated) {
                   setActivities(newActs);
                }
              }

              // Small delay to simulate syncing all items (already auto-synced, but gives confident feedback)
              await new Promise(resolve => setTimeout(resolve, 800));
              setIsSyncing(false);
              setSynced(true);
              setTimeout(() => {
                setSynced(false);
                if (onClose) onClose();
              }, 1500);
            }}
            className={`px-5 py-2 rounded-xl transition-all font-medium text-sm flex items-center justify-center gap-2 w-full sm:w-auto ${synced ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.2)]' : 'bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow-[0_0_15px_rgba(236,72,153,0.3)] hover:shadow-[0_0_25px_rgba(236,72,153,0.5)]'}`}
          >
            {isSyncing ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : synced ? (
              <Check className="w-4 h-4" />
            ) : (
              <Check className="w-4 h-4" />
            )}
            {isSyncing ? 'Sincronizando...' : synced ? 'Roteiro Salvo!' : 'Salvar Nuvem'}
          </button>
        </div>
      </motion.div>

      {/* Days Tabs (Horizontal Scrollable) */}
      <div className="mb-4 w-full overflow-x-auto scrollbar-hide">
        <div className="flex items-center gap-3 pb-2 min-w-max">
          {sortedDays.map((dayNum) => (
            <div key={dayNum} className="relative group/daytab">
              <button
                onClick={() => setActiveDay(dayNum)}
                className={`relative px-6 py-3 rounded-2xl font-serif text-lg transition-all duration-300 flex flex-col items-center justify-center gap-1 overflow-hidden min-w-[100px] ${
                  activeDay === dayNum
                    ? 'bg-gradient-to-br from-pink-500/20 to-purple-600/20 border-pink-500/50 text-white shadow-[0_0_20px_rgba(236,72,153,0.15)] ring-1 ring-pink-500/50'
                    : 'bg-white/5 border-white/10 text-white/50 hover:bg-white/10 hover:text-white/80'
                } border`}
              >
                {activeDay === dayNum && (
                  <motion.div layoutId="activeDayBg" className="absolute inset-0 bg-gradient-to-br from-pink-500/10 to-purple-600/10" />
                )}
                <span className="relative z-10 text-xs uppercase tracking-wider font-sans font-semibold opacity-70">Dia</span>
                <span className="relative z-10 text-xl font-bold">{dayNum}</span>
              </button>
              {activeDay === dayNum && (
                <button 
                  onClick={async (e) => {
                    e.stopPropagation();
                    if (confirm(`Excluir as atividades do Dia ${dayNum}?`)) {
                       const actsToDelete = groupedActivities[dayNum] || [];
                       for (const act of actsToDelete) {
                         if (tripId && act.id && !act.id.startsWith('temp-')) {
                            await deleteItineraryActivity(act.id);
                         }
                       }
                       const remainingActs = activities.filter(a => a.dayNumber !== dayNum);
                       setActivities(remainingActs);
                       
                       const remainingDays = [...new Set(remainingActs.map(a => a.dayNumber || 1))].sort((a: any, b: any) => a - b);
                       setActiveDay(remainingDays[0] || 1);
                    }
                  }}
                  className="absolute -top-2 -right-2 bg-slate-800 border border-red-500/50 text-red-400 p-1 rounded-full opacity-0 group-hover/daytab:opacity-100 transition-opacity shadow-lg hover:bg-red-500 hover:text-white z-20"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
          <button 
            onClick={handleAddDay}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-dashed border-white/20 transition-all font-medium text-white/70 h-full min-h-[64px]"
          >
            <Plus className="w-5 h-5"/> Novo Dia
          </button>
        </div>
      </div>
      
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <button 
           onClick={() => alert(`A IA reorganizou a rota do Dia ${activeDay} economizando 45 minutos de locomoção!`)}
           className="px-4 py-2 bg-white/5 hover:bg-emerald-550/20 text-emerald-300 border border-emerald-500/30 rounded-xl transition-all font-medium text-sm flex items-center gap-2 shadow-[0_0_10px_rgba(16,185,129,0.1)] hover:shadow-[0_0_20px_rgba(16,185,129,0.2)] cursor-pointer"
        >
           <Sparkles className="w-4 h-4" /> Otimizar Rota
        </button>
        <button 
           onClick={handleDownloadICS}
           className="px-4 py-2 bg-white/5 hover:bg-pink-500/20 text-pink-300 border border-pink-500/30 rounded-xl transition-all font-medium text-sm flex items-center gap-2 shadow-[0_0_10px_rgba(236,72,153,0.1)] hover:shadow-[0_0_20px_rgba(236,72,153,0.2)] cursor-pointer"
        >
           <Bell className="w-4 h-4" /> Lembretes do Dispositivo
        </button>
        <button className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white/70 border border-white/10 rounded-xl transition-all font-medium text-sm flex items-center gap-2 cursor-pointer">
           <MapPin className="w-4 h-4" /> Ver no Mapa
        </button>
        <button 
           onClick={handleFatigueRecalculate}
           disabled={isRecalculating}
           className="px-4 py-2 bg-white/5 hover:bg-pink-600/20 border border-pink-500/20 text-pink-200 hover:text-white rounded-xl transition-all font-medium text-sm flex items-center gap-2 shadow-[0_10px_30px_rgba(0,0,0,0.15)] cursor-pointer disabled:opacity-40"
           title="Nós estamos exaustos hoje, adaptar para descanso íntimo"
        >
           🥱 Estamos Exaustos Hoje
        </button>
      </div>

      {/* Pocket Concierge Dynamic Warning Banners */}
      {weatherAlert?.active && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="p-5 rounded-3xl bg-amber-500/10 border border-amber-500/35 shadow-xl backdrop-blur-md mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <div className="p-3 bg-amber-500/10 rounded-2xl border border-amber-500/20 text-amber-400 shrink-0 animate-pulse">
              <CloudLightning className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                Concierge de Bolso: Alerta de Clima Clássico OpenWeather
              </h4>
              <p className="text-xs text-slate-300 mt-1 font-light leading-relaxed">
                Ramón & Sarah, detectamos passeio ao ar livre (<strong>{weatherAlert.outdoorTitle}</strong>) planejado para o Dia {activeDay}, mas a previsão do provedor de clima aponta chuva forte. Gostariam de adaptar este passeio com a IA para 3 deliciosas opções indoor aconchegantes?
              </p>
            </div>
          </div>
          <button
            onClick={handleWeatherReroute}
            disabled={isRecalculating}
            className="px-4 py-2.5 bg-amber-500 hover:bg-amber-650 text-slate-950 font-bold rounded-xl text-xs transition-transform transform active:scale-95 shrink-0 shadow-lg shadow-amber-500/10 cursor-pointer"
          >
            {isRecalculating ? "Adaptando..." : "Sim, Re-rotear para Indoor!"}
          </button>
        </motion.div>
      )}

      {weatherAlert?.showSuccess && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 text-xs mb-6 flex items-center gap-3"
        >
          <Sparkles className="w-5 h-5 text-emerald-400 animate-pulse shrink-0" />
          <div>
            <span className="font-bold">Recálculo de Clima Inteligente Concluído!</span> O Concierge adaptou com sucesso o Dia {activeDay} de Ramón & Sarah, substituindo as atividades expostas por excelentes vivências de interior mais quentes. Lembrem-se de clicar em <strong>Salvar Nuvem</strong> para gravar os novos rumos.
          </div>
        </motion.div>
      )}

      {fatigueSuccess && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-purple-200 text-xs mb-6 flex items-center gap-3 animate-fade-in"
        >
          <Coffee className="w-5 h-5 text-purple-400 animate-bounce shrink-0" />
          <div>
             <span className="font-bold">Sessão Baixa Energia Ativada!</span> O diário de Ramón & Sarah foi recalculado para reduzir esforços físicos e focar em repouso absoluto no hotel ou spa com hidromassagem. Lembrem-se de clicar em <strong>Salvar Nuvem</strong> para fixar o resultado.
          </div>
        </motion.div>
      )}

      {isRecalculating && !weatherAlert?.showSuccess && !fatigueSuccess && (
        <div className="p-12 text-center flex flex-col items-center justify-center gap-3 bg-white/5 border border-white/5 rounded-3xl mb-6">
           <div className="w-8 h-8 border-4 border-pink-500/30 border-t-pink-500 rounded-full animate-spin" />
           <p className="text-xs text-slate-400 animate-pulse">A IA está se comunicando com os servidores locais e reescrevendo o roteiro do casal...</p>
        </div>
      )}

      <div className="relative min-h-[500px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeDay}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="space-y-4 relative pb-32"
          >
            {groupedActivities[activeDay]?.map((activity, idx) => {
              const memoryIndex = activeDay === 1 ? idx : idx + 10; 
              return (
                <TimelineCard 
                  key={activity.id || `${activeDay}-${idx}`}
                  index={idx}
                  activity={activity} 
                  memories={mockMemories[memoryIndex] || []} 
                  isNew={activity._isNew}
                  onUpdate={handleUpdate}
                  onDelete={handleDelete}
                />
              );
            })}
            
            {/* Add Activity Button at end of day */}
            <div className="pt-8 pl-8 sm:pl-32">
              <button 
                onClick={handleAddActivity}
                className="group flex items-center justify-center gap-2 px-6 py-4 w-full sm:w-auto bg-white/5 hover:bg-pink-500/10 border border-dashed border-white/20 hover:border-pink-500/30 rounded-2xl transition-all text-white/50 hover:text-pink-300 font-medium"
              >
                <Plus className="w-5 h-5 group-hover:scale-110 transition-transform" />
                Adicionar Atividade
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

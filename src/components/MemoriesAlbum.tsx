import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { MapPin, Calendar, Camera, ChevronLeft, ChevronRight, X, Image as ImageIcon, Play, Video } from 'lucide-react';
import { fetchCompletedTrips, fetchItineraries } from '../services/trips';
import { supabase } from '../lib/supabase';
import { PlaneLoader } from './PlaneLoader';
import { TripSensoryDetails } from './TripSensoryDetails';

export function MemoriesAlbum({ coupleId, initialSelectedTrip }: { coupleId: string, initialSelectedTrip?: any }) {
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTrip, setSelectedTrip] = useState<any | null>(null);
  const [memories, setMemories] = useState<any[]>([]);
  const [loadingMemories, setLoadingMemories] = useState(false);
  const [selectedMemoryIndex, setSelectedMemoryIndex] = useState<number | null>(null);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newCaption, setNewCaption] = useState('');
  const [itineraries, setItineraries] = useState<any[]>([]);

  useEffect(() => {
    async function loadTrips() {
      try {
        const data = await fetchCompletedTrips(coupleId);
        setTrips(data || []);
      } catch (err) {
        console.error("Error fetching completed trips:", err);
      } finally {
        setLoading(false);
      }
    }
    if (coupleId) loadTrips();
  }, [coupleId]);

  useEffect(() => {
    if (initialSelectedTrip) {
      handleSelectTrip(initialSelectedTrip);
    } else {
      setSelectedTrip(null);
    }
  }, [initialSelectedTrip]);

  const handleSelectTrip = async (trip: any) => {
    setSelectedTrip(trip);
    setLoadingMemories(true);
    try {
      const itins = await fetchItineraries(trip.id);
      setItineraries(itins || []);
      const allMemories = (itins || []).flatMap((it: any) => it.memories || []);
      setMemories(allMemories);
    } catch (err) {
      console.error("Error fetching memories:", err);
    } finally {
      setLoadingMemories(false);
    }
  };

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const resizeImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          const MAX_DIMENSION = 800;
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
          resolve(canvas.toDataURL('image/jpeg', 0.7));
        };
        img.src = event.target?.result as string;
      };
      reader.onerror = error => reject(error);
      reader.readAsDataURL(file);
    });
  };

  const handleMediaChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      if (file.type.startsWith('video/')) {
        const video = document.createElement('video');
        video.preload = 'metadata';
        
        video.onloadedmetadata = function() {
          window.URL.revokeObjectURL(video.src);
          if (video.duration > 16) { // allow a bit of slack
            alert("O vídeo deve ter no máximo 15 segundos.");
            return;
          }
          if (file.size > 15 * 1024 * 1024) { // 15MB limit
            alert("O vídeo é muito grande. Tente um arquivo menor que 15MB.");
            return;
          }
          const reader = new FileReader();
          reader.onload = (event) => {
             setNewImageUrl(event.target?.result as string);
          };
          reader.readAsDataURL(file);
        }
        video.src = URL.createObjectURL(file);
      } else {
        const base64Str = await resizeImage(file);
        setNewImageUrl(base64Str);
      }
    } catch (err) {
      alert("Erro ao processar arquivo.");
    }
  };

  const handleAddMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newImageUrl || itineraries.length === 0) return;
    
    const targetItineraryId = itineraries[0]?.id;
    if (!targetItineraryId) return;

    try {
      const { data, error } = await supabase.from('memories').insert([{
        itinerary_id: targetItineraryId,
        image_url: newImageUrl,
        caption: newCaption
      }]).select().single();

      if (error) throw error;
      if (data) {
        setMemories([...memories, data]);
        setNewImageUrl('');
        setNewCaption('');
        setShowAddForm(false);
      }
    } catch (err) {
      console.error("Error adding memory:", err);
    }
  };

  if (loading) return <PlaneLoader text="Carregando memórias..." />;

  if (selectedTrip) {
    return (
      <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="w-full max-w-5xl mx-auto px-4 sm:px-8 pt-4 pb-32">
        <button onClick={() => setSelectedTrip(null)} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-6">
          <ChevronLeft className="w-5 h-5" /> Voltar aos Álbuns
        </button>

        <div className="flex flex-col sm:flex-row items-center sm:items-end justify-between mb-8 gap-4">
           <div>
             <h2 className="text-3xl font-serif text-white">{selectedTrip.destination}</h2>
             <p className="text-pink-400 flex items-center gap-2 mt-2">
                <Calendar className="w-4 h-4" /> 
                {new Date(selectedTrip.start_date).toLocaleDateString('pt-BR')} - {new Date(selectedTrip.end_date).toLocaleDateString('pt-BR')}
             </p>
           </div>
           <button onClick={() => setShowAddForm(!showAddForm)} className="px-4 py-2 bg-pink-500/20 text-pink-300 rounded-xl hover:bg-pink-500/30 transition-all flex items-center gap-2 border border-pink-500/30">
             <Camera className="w-4 h-4" /> Nova Recordação
           </button>
        </div>

        <TripSensoryDetails tripId={selectedTrip.id} endDate={selectedTrip.end_date} />

        {showAddForm && (
          <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} onSubmit={handleAddMemory} className="glass-panel p-6 rounded-3xl border border-pink-500/20 mb-8 overflow-hidden">
            <h3 className="text-lg font-medium text-white mb-4">Adicionar Recordação</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-1">Upload da Imagem ou Vídeo</label>
                <div className="flex items-center flex-col sm:flex-row gap-4">
                  <input type="file" accept="image/*,video/*" onChange={handleMediaChange} ref={fileInputRef} className="hidden" />
                  <button type="button" onClick={() => fileInputRef.current?.click()} className="flex w-full sm:w-auto items-center justify-center gap-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white px-4 py-2 rounded-xl transition-colors">
                    <Camera className="w-5 h-5" /> Selecionar Arquivo
                  </button>
                  {newImageUrl && (
                    <div className="h-16 w-16 min-w-[4rem] rounded-xl overflow-hidden shadow-lg border border-white/20 bg-black/50">
                      {newImageUrl.startsWith('data:video') ? (
                        <video src={newImageUrl} className="w-full h-full object-cover" />
                      ) : (
                        <img src={newImageUrl} alt="Preview" className="w-full h-full object-cover" />
                      )}
                    </div>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">Descrição</label>
                <textarea value={newCaption} onChange={(e) => setNewCaption(e.target.value)} placeholder="Incrível pôr do sol..." className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white placeholder:text-slate-500 focus:outline-none focus:border-pink-500/50 resize-none" rows={2} />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowAddForm(false)} className="px-4 py-2 text-slate-400 hover:text-white transition-colors">Cancelar</button>
                <button type="submit" disabled={itineraries.length === 0} className="px-6 py-2 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-xl hover:opacity-90 transition-all font-medium disabled:opacity-50">Salvar</button>
              </div>
              {itineraries.length === 0 && <p className="text-xs text-red-400 mt-2">Esta viagem não tem um itinerário ativo para vincular a foto.</p>}
            </div>
          </motion.form>
        )}

        {loadingMemories ? (
           <PlaneLoader text="Carregando recordações..." />
        ) : memories.length === 0 ? (
           <div className="text-center py-20 glass-panel rounded-3xl border border-dashed border-white/10">
             <ImageIcon className="w-12 h-12 text-white/20 mx-auto mb-4" />
             <p className="text-slate-400">Nenhuma recordação ainda para esta viagem.</p>
           </div>
        ) : (
           <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
             {memories.map((mem, index) => {
                const isVideo = mem.image_url?.startsWith('data:video');
                return (
                 <div key={mem.id} className="break-inside-avoid relative group rounded-2xl overflow-hidden glass-panel border border-white/10 cursor-pointer" onClick={() => setSelectedMemoryIndex(index)}>
                   {isVideo ? (
                     <div className="relative w-full group/video">
                       <video src={mem.image_url} className="w-full h-auto object-cover max-h-[60vh]" />
                       <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover/video:bg-black/10 transition-colors pointer-events-none">
                         <div className="bg-black/40 p-3 rounded-full backdrop-blur-md">
                           <Play className="w-8 h-8 text-white ml-1" />
                         </div>
                       </div>
                       <div className="absolute top-3 right-3 bg-black/40 p-2 rounded-full backdrop-blur-md pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                          <Video className="w-4 h-4 text-white" />
                       </div>
                     </div>
                   ) : (
                     <img src={mem.image_url} alt={mem.caption} className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-700" />
                   )}
                   {mem.caption && (
                     <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent pointer-events-none">
                       <p className="text-white text-sm drop-shadow-md">{mem.caption}</p>
                     </div>
                   )}
                 </div>
                );
             })}
           </div>
        )}

        {selectedMemoryIndex !== null && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4" onClick={() => setSelectedMemoryIndex(null)}>
            <button className="absolute top-4 right-4 text-white/70 hover:text-white p-2 transition-colors z-50" onClick={() => setSelectedMemoryIndex(null)}>
              <X className="w-8 h-8" />
            </button>
            <button className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50 hover:text-white p-2 transition-colors z-50" onClick={(e) => { e.stopPropagation(); setSelectedMemoryIndex(selectedMemoryIndex > 0 ? selectedMemoryIndex - 1 : memories.length - 1); }}>
              <ChevronLeft className="w-10 h-10" />
            </button>
            <button className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 hover:text-white p-2 transition-colors z-50" onClick={(e) => { e.stopPropagation(); setSelectedMemoryIndex(selectedMemoryIndex < memories.length - 1 ? selectedMemoryIndex + 1 : 0); }}>
              <ChevronRight className="w-10 h-10" />
            </button>

            <div className="max-w-4xl max-h-[85vh] relative flex flex-col items-center justify-center" onClick={(e) => e.stopPropagation()}>
              {memories[selectedMemoryIndex].image_url?.startsWith('data:video') ? (
                <video src={memories[selectedMemoryIndex].image_url} controls autoPlay className="max-w-full max-h-[85vh] rounded-xl object-contain shadow-2xl" />
              ) : (
                <img src={memories[selectedMemoryIndex].image_url} alt={memories[selectedMemoryIndex].caption} className="max-w-full max-h-[85vh] rounded-xl object-contain shadow-2xl" />
              )}
              {memories[selectedMemoryIndex].caption && (
                <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/90 via-black/60 to-transparent rounded-b-xl pointer-events-none">
                  <p className="text-white text-lg text-center drop-shadow-lg">{memories[selectedMemoryIndex].caption}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-5xl mx-auto px-4 sm:px-8 pt-4 pb-32">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-serif text-white">Álbum de Memórias</h2>
      </div>

      {trips.length === 0 ? (
         <div className="text-center py-20 glass-panel rounded-3xl border border-dashed border-white/10">
           <MapPin className="w-12 h-12 text-white/20 mx-auto mb-4" />
           <p className="text-slate-400">Vocês ainda não têm viagens concluídas.</p>
         </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {trips.map((trip) => (
            <button key={trip.id} onClick={() => handleSelectTrip(trip)} className="group text-left glass-panel rounded-3xl overflow-hidden border border-white/10 hover:border-pink-500/30 hover:shadow-[0_0_30px_rgba(236,72,153,0.15)] transition-all duration-300 relative">
               <div className="h-40 bg-slate-900 relative overflow-hidden">
                 <img src={`https://images.unsplash.com/featured/600x400/?${encodeURIComponent(trip.destination)}`} alt={trip.destination} className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700" />
                 <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent" />
                 <div className="absolute right-4 bottom-4 w-12 h-12 rounded-full bg-slate-900/65 backdrop-blur-md flex items-center justify-center border border-white/10 group-hover:scale-110 transition-transform">
                    <ImageIcon className="w-6 h-6 text-pink-300" />
                 </div>
               </div>
               <div className="p-6">
                  <h3 className="text-xl font-medium text-white mb-2 group-hover:text-pink-300 transition-colors">{trip.destination}</h3>
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <Calendar className="w-4 h-4" />
                    {new Date(trip.start_date).toLocaleDateString('pt-BR')}
                  </div>
               </div>
            </button>
          ))}
        </div>
      )}
    </motion.div>
  );
}

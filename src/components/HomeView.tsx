import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { MapPin, Calendar, Heart, ArrowRight, Compass, Sparkles, CheckSquare, Image as ImageIcon, MessageSquare, Award, Play } from 'lucide-react';
import { fetchCompletedTrips, fetchPlannedTrips, fetchItineraries } from '../services/trips';
import { PlaneLoader } from './PlaneLoader';
import { MiniWeather } from './MiniWeather';

interface HomeViewProps {
  coupleId: string;
  coupleData: any;
  activeTrip: any;
  onSelectTrip: (trip: any, activities: any[]) => void;
  setActiveTab: (tab: 'home' | 'my-trips' | 'create' | 'current-trip' | 'settings' | 'alerts') => void;
}

export function HomeView({ coupleId, coupleData, activeTrip, onSelectTrip, setActiveTab }: HomeViewProps) {
  const [completedTrips, setCompletedTrips] = useState<any[]>([]);
  const [plannedTrips, setPlannedTrips] = useState<any[]>([]);
  const [highlightedTripActivities, setHighlightedTripActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Stats calculation
  const totalDays = completedTrips.reduce((acc, trip) => {
    if (!trip.start_date || !trip.end_date) return acc;
    const start = new Date(trip.start_date);
    const end = new Date(trip.end_date);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return acc + diffDays;
  }, 0);

  useEffect(() => {
    async function loadData() {
      if (!coupleId) return;
      setLoading(true);
      try {
        const [completed, planned] = await Promise.all([
          fetchCompletedTrips(coupleId),
          fetchPlannedTrips(coupleId)
        ]);
        setCompletedTrips(completed || []);
        setPlannedTrips(planned || []);

        const hTrip = activeTrip || (planned && planned.length > 0 ? planned[0] : null);
        if (hTrip?.id) {
          try {
            const itins = await fetchItineraries(hTrip.id);
            const acts = itins.map((it: any) => ({
               id: it.id,
               dayNumber: it.day_number,
               time: it.activity_time?.slice(0, 5) || '12:00',
               title: it.title,
               locationName: it.location_name || '',
               description: it.description || '',
               estimatedCost: it.estimated_cost || 0,
               memories: it.memories || []
            }));
            setHighlightedTripActivities(acts);
          } catch (e) {
            console.warn("Failed fetching highlighted activities", e);
          }
        }
      } catch (e) {
        console.error("Error loading home data:", e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [coupleId, activeTrip]);

  const handleTripClick = async (trip: any) => {
    try {
      const itins = await fetchItineraries(trip.id);
      const acts = itins.map((it: any) => ({
         id: it.id,
         dayNumber: it.day_number,
         time: it.activity_time?.slice(0, 5) || '12:00',
         title: it.title,
         locationName: it.location_name || '',
         description: it.description || '',
         estimatedCost: it.estimated_cost || 0,
         memories: it.memories || []
      }));
      onSelectTrip(trip, acts);
      setActiveTab('current-trip');
    } catch (e) {
      console.error(e);
      alert("Não foi possível carregar o roteiro.");
    }
  };

  const formatTripDates = (start?: string, end?: string) => {
    if (!start) return '';
    try {
       const ds = new Date(start);
       const de = end ? new Date(end) : ds;
       const sStr = ds.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace(' de ', '/');
       const eStr = de.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace(' de ', '/');
       return sStr === eStr ? sStr : `${sStr} - ${eStr}`;
    } catch(e) { return ''; }
  };

  if (loading) {
    return <PlaneLoader text="Sincronizando as memórias dos pombinhos..." />;
  }

  // Define actual current trip or fall back to the next planned trip
  const highlightedTrip = activeTrip || (plannedTrips.length > 0 ? plannedTrips[0] : null);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }} 
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="w-full max-w-5xl mx-auto px-4 sm:px-8 space-y-10 pb-16"
    >
      {/* Banner de Boas-vindas Amoroso */}
      <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 border border-white/10 glass-panel bg-gradient-to-br from-indigo-950/40 via-purple-950/20 to-pink-950/30">
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-slate-950/20 to-transparent pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-pink-500/10 border border-pink-500/20 text-pink-300 text-xs font-semibold uppercase tracking-wider">
              <Heart className="w-3.5 h-3.5 fill-pink-500 text-pink-400" /> Nosso Diário de Bordo
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif text-white tracking-tight">
              Eternizando cada destino juntos
            </h2>
            <p className="text-slate-300 max-w-xl text-sm sm:text-base">
              Vocês já compartilharam momentos incríveis navegando pelo mundo. Aqui está o resumo das suas conexões de viagem!
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center flex flex-col justify-center min-w-[75px] sm:min-w-[100px]">
              <span className="text-2xl sm:text-3xl font-serif font-semibold text-white">{completedTrips.length}</span>
              <span className="text-[10px] sm:text-xs text-slate-400 mt-1 uppercase tracking-wider">Viagens</span>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center flex flex-col justify-center min-w-[75px] sm:min-w-[100px]">
              <span className="text-2xl sm:text-3xl font-serif font-semibold text-pink-300">{totalDays}</span>
              <span className="text-[10px] sm:text-xs text-slate-400 mt-1 uppercase tracking-wider">Dias</span>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center flex flex-col justify-center min-w-[75px] sm:min-w-[100px]">
              <span className="text-2xl sm:text-3xl font-serif font-semibold text-purple-300">
                {plannedTrips.length}
              </span>
              <span className="text-[10px] sm:text-xs text-slate-400 mt-1 uppercase tracking-wider">Próximas</span>
            </div>
          </div>
        </div>
      </div>

      {/* --- MINI CLIMA DO DESTINO ATUAL --- */}
      <MiniWeather currentDestination={highlightedTrip?.destination} />

      {/* --- SEÇÃO: VIAGEM ATUAL / PRÓXIMA VIAGEM --- */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-serif text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-pink-400 animate-pulse" />
            Viagem Atual / Próximo Destino
          </h3>
        </div>

        {highlightedTrip ? (
          <div 
            onClick={() => handleTripClick(highlightedTrip)}
            className="group relative h-64 sm:h-80 rounded-3xl overflow-hidden glass-panel border border-white/10 hover:border-pink-500/30 hover:shadow-[0_0_40px_rgba(236,72,153,0.15)] transition-all duration-500 cursor-pointer"
          >
            {/* Dark & Gradient Overlay */}
            <div className="absolute inset-0 bg-black/40 z-10 transition-opacity group-hover:bg-black/35" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent z-20" />
            
            {/* Background Image (dynamic search mock, premium look) */}
            <img 
              src={`https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1600&q=80`}
              alt={highlightedTrip.destination}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover z-0 transition-transform duration-1000 group-hover:scale-105"
            />

            {/* Content Overlay */}
            <div className="absolute inset-0 z-30 p-6 sm:p-8 flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <span className="px-3.5 py-1.5 rounded-full bg-pink-500/25 border border-pink-500/30 backdrop-blur-md text-pink-200 text-xs font-semibold tracking-wide flex items-center gap-1.5 uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-pink-400 animate-pulse" />
                  {highlightedTrip.id === activeTrip?.id ? 'Ativa no Momento' : 'Próxima nos Planos'}
                </span>

                <div className="flex -space-x-2">
                  {coupleData?.users?.map((user: any, i: number) => (
                    <div key={user.id} className="w-10 h-10 rounded-full border-2 border-slate-950/80 overflow-hidden bg-slate-800 shadow-md">
                      <img src={user.avatar_url} alt={user.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-pink-300 text-sm font-semibold">
                  <MapPin className="w-4 h-4" />
                  <span>{highlightedTrip.destination}</span>
                </div>
                
                <h4 className="text-3xl sm:text-5xl font-serif font-bold text-white tracking-tight leading-tight">
                  {highlightedTrip.destination}
                </h4>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/10">
                  <div className="flex items-center gap-2 text-slate-300 text-sm">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span>{formatTripDates(highlightedTrip.start_date, highlightedTrip.end_date)}</span>
                  </div>

                  <span className="inline-flex items-center gap-1.5 group-hover:text-pink-300 text-white text-sm font-semibold transition-colors">
                    Ver Roteiro <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="glass-panel border border-dashed border-white/10 rounded-3xl p-10 text-center flex flex-col items-center justify-center space-y-4">
            <Compass className="w-12 h-12 text-slate-500 animate-pulse" />
            <h4 className="text-lg font-medium text-white">Nenhum plano ativo no horizonte</h4>
            <p className="text-slate-400 text-sm max-w-sm">
              Vocês não têm viagens planejadas agora. Que tal deixar a IA desenhar um roteiro surpresa?
            </p>
            <button 
              onClick={() => setActiveTab('create')}
              className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white font-medium text-sm flex items-center gap-2 transition-all shadow-lg shadow-pink-500/20"
            >
              <Sparkles className="w-4 h-4" /> Criar Roteiro
            </button>
          </div>
        )}
      </div>

      {/* --- SEÇÃO: VIAGENS REALIZADAS (HISTÓRICO) --- */}
      <div className="space-y-4">
        <h3 className="text-xl font-serif text-white flex items-center gap-2">
          <Award className="w-5 h-5 text-purple-400" />
          Nossas Viagens Realizadas ({completedTrips.length})
        </h3>

        {completedTrips.length === 0 ? (
          <div className="glass-panel border border-white/5 rounded-3xl p-10 text-center flex flex-col items-center justify-center space-y-3">
            <p className="text-slate-400 text-sm">
              Nenhuma viagem concluída gravada ainda. Complete uma viagem ativa no planejador para adicioná-la ao seu álbum eterno!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {completedTrips.map((trip, idx) => (
              <div 
                key={trip.id}
                onClick={() => handleTripClick(trip)}
                className="group glass-panel rounded-3xl overflow-hidden border border-white/10 hover:border-pink-500/30 hover:shadow-[0_0_25px_rgba(236,72,153,0.1)] transition-all duration-300 relative flex flex-col cursor-pointer"
              >
                {/* Simulated Thumbnail */}
                <div className="h-32 bg-slate-900 relative shrink-0">
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent z-10" />
                  <img 
                    src={`https://images.unsplash.com/featured/600x400/?${encodeURIComponent(trip.destination)}`}
                    alt={trip.destination}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-65 group-hover:opacity-80 transition-opacity"
                  />
                  <div className="absolute right-4 bottom-4 w-8 h-8 rounded-full bg-pink-500/20 backdrop-blur-md flex items-center justify-center border border-pink-500/30">
                    <Heart className="w-4 h-4 text-pink-300 fill-pink-500/30" />
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h4 className="text-lg font-medium text-white group-hover:text-pink-300 transition-colors">
                      {trip.destination}
                    </h4>
                    <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{new Date(trip.start_date).toLocaleDateString('pt-BR')}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-white/5 text-xs">
                    <span className="text-purple-300 font-medium flex items-center gap-1">
                      👑 Concluída com Sucesso
                    </span>
                    <span className="text-slate-400 group-hover:text-white transition-colors flex items-center gap-1 font-semibold">
                      Abrir Álbum <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

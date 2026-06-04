import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { MapPin, Calendar, Compass, Heart, ArrowRight } from 'lucide-react';
import { fetchCompletedTrips, fetchItineraries } from '../services/trips';
import { PlaneLoader } from './PlaneLoader';

export function MyTrips({ coupleId, onSelectTrip }: { coupleId: string, onSelectTrip: (trip: any, activities: any[]) => void }) {
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadTrips = async () => {
    try {
      const data = await fetchCompletedTrips(coupleId);
      setTrips(data || []);
    } catch (err) {
      console.error("Error fetching completed trips:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (coupleId) loadTrips();
  }, [coupleId]);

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
    } catch (e) {
      console.error(e);
      alert("Não foi possível carregar o roteiro.");
    }
  };

  if (loading) {
    return <PlaneLoader text="Carregando suas viagens realizadas..." />;
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-5xl mx-auto px-4 sm:px-8 py-4 space-y-8 animate-fade-in"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-serif text-white">Nossas Viagens Realizadas</h2>
      </div>

      {trips.length === 0 ? (
         <div className="text-center py-20 glass-panel rounded-3xl border border-dashed border-white/10 p-6">
           <Compass className="w-12 h-12 text-white/20 mx-auto mb-4 animate-pulse" />
           <p className="text-slate-400">Vocês não têm viagens finalizadas registradas no momento.</p>
           <p className="text-slate-500 text-xs mt-2">Finalizem seu roteiro atual na aba 'Roteiro' para arquivá-lo aqui!</p>
         </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {trips.map((trip, idx) => (
            <div 
              key={trip.id}
              className="group glass-panel rounded-3xl overflow-hidden border border-white/10 hover:border-pink-500/30 hover:shadow-[0_0_30px_rgba(236,72,153,0.15)] transition-all duration-300 relative flex flex-col cursor-pointer"
              onClick={() => handleTripClick(trip)}
            >
               <div className="h-32 bg-slate-900 relative shrink-0">
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent z-10" />
                  <img 
                    src={`https://images.unsplash.com/featured/600x400/?${encodeURIComponent(trip.destination)}`}
                    alt={trip.destination}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-65 group-hover:opacity-80 transition-opacity"
                  />
                  <div className="absolute right-4 bottom-4 w-10 h-10 rounded-full bg-pink-500/20 backdrop-blur-md flex items-center justify-center border border-pink-500/30 group-hover:scale-110 transition-transform">
                     <Heart className="w-5 h-5 text-pink-300 fill-pink-500/30" />
                  </div>
               </div>
               
               <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="text-lg font-medium text-white group-hover:text-pink-300 transition-colors">{trip.destination}</h3>
                    <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      <span>{new Date(trip.start_date).toLocaleDateString('pt-BR')}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between pt-3 border-t border-white/5 text-xs">
                    <span className="text-emerald-300 font-medium flex items-center gap-1">
                      ✨ Concluída
                    </span>
                    <span className="text-slate-400 group-hover:text-white transition-colors flex items-center gap-1 font-semibold">
                      Ver Álbum & Roteiro <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
               </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
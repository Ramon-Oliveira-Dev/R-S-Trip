import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Heart, CheckSquare, Search, Compass, MapPin } from 'lucide-react';
import { ExploreMap } from './ExploreMap';
import { fetchRealPlaces } from '../services/ai';
import { createItineraryActivity } from '../services/trips'; // Importando a função de salvar
import { PlaneLoader } from './PlaneLoader';

// Adicionamos a propriedade tripId aqui
interface ExploreViewProps {
  tripId: string;
  destination: string;
  activities: any[];
}

export function ExploreView({ tripId, destination, activities }: ExploreViewProps) {
  const [mapMode, setMapMode] = useState<'cards' | 'map'>('cards');
  const [isMapLoaded, setIsMapLoaded] = useState(false);

  const [places, setPlaces] = useState<any[]>([]);
  const [loadingPlaces, setLoadingPlaces] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadPlaces() {
       setLoadingPlaces(true);
       setErrorMsg(null);
       try {
          const realPlaces = await fetchRealPlaces(destination);
          setPlaces(realPlaces);
       } catch (err: any) {
          console.error(err);
          setErrorMsg(err.message || 'Erro ao carregar locais.');
       } finally {
          setLoadingPlaces(false);
       }
    }
    if (destination && destination !== 'Novo Roteiro') {
       loadPlaces();
    } else {
       setLoadingPlaces(false);
    }
  }, [destination]);

  const categories = ['🍽️ Restaurantes', '📍 Atrações', '☕ Cafés', '🍕 Comidas baratas', '🥐 Padarias', '❤️ Lugares românticos'];

  // Função para salvar o lugar escolhido no Supabase
  const handleAddPlaceToTrip = async (place: any) => {
    if (!tripId) {
      alert("Erro: ID da viagem não encontrado (tripId).");
      return;
    }

    try {
      const novaAtividade = {
        dayNumber: 1, // Definido como Dia 1 temporariamente
        title: place.name,
        description: place.description,
        locationName: place.name,
        estimatedCost: 0 
      };

      await createItineraryActivity(tripId, novaAtividade);
      alert(`Sucesso! ${place.name} foi adicionado ao seu roteiro.`);
    } catch (error) {
      console.error("Erro ao salvar local:", error);
      alert("Erro ao adicionar este local. Tente novamente.");
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-5xl mx-auto px-4 sm:px-8 py-4 space-y-8"
    >
      <div className="flex justify-between items-end mb-4">
        <h3 className="text-2xl font-serif text-white">Explorar {destination}</h3>
        <button className="text-pink-400 text-sm hover:underline">Navegue por tudo</button>
      </div>

      {/* Categorias */}
      <div>
        <h4 className="text-lg font-medium text-white mb-4">Categorias</h4>
        <div className="flex overflow-x-auto gap-3 pb-2 no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
          {categories.map(cat => (
            <button key={cat} className="flex-shrink-0 bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-xl text-sm text-slate-200 transition-colors whitespace-nowrap">
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Lugares Principais a Visitar */}
      <div>
        <h4 className="text-lg font-medium text-white mb-4">Lugares principais a visitar</h4>
        
        {loadingPlaces ? (
          <div className="py-20">
             <PlaneLoader text="Carregando recomendações..." />
          </div>
        ) : errorMsg ? (
          <div className="py-10 text-center text-red-300 glass-panel border border-red-500/20 rounded-3xl p-6">
             <div className="w-12 h-12 rounded-full border border-red-500/30 flex items-center justify-center mx-auto mb-4 bg-red-500/10">
               <span className="text-xl font-bold">!</span>
             </div>
             <p className="font-medium text-lg mb-2">Ops! Ocorreu um erro.</p>
             <p className="text-sm">{errorMsg}</p>
          </div>
        ) : places.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {places.map((place, idx) => (
              <div key={idx} className="glass-panel p-4 rounded-3xl flex flex-col gap-3 group cursor-pointer hover:border-pink-500/30 transition-colors">
                <div className="w-full h-40 rounded-2xl overflow-hidden relative bg-slate-800">
                  <img src={`https://images.unsplash.com/featured/600x400/?${encodeURIComponent(place.name + ', ' + destination)}`} alt={place.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <button className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white/80 hover:text-white border border-white/10">
                    <Heart className="w-4 h-4" />
                  </button>
                </div>
                <div>
                  <h4 className="font-medium text-white text-lg leading-tight mb-1">{place.name}</h4>
                  <div className="flex items-center gap-2 text-sm z-10 flex-wrap">
                    <span className="text-yellow-400">★ {place.rating}</span>
                    <span className="text-slate-400">({place.reviews})</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-2 line-clamp-2">{place.description}</p>
                </div>
                {/* Botão conectado à função que criamos */}
                <button 
                  onClick={() => handleAddPlaceToTrip(place)}
                  className="mt-auto w-full py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <CheckSquare className="w-4 h-4" /> Adicionar à viagem
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-10 text-center text-slate-400 glass-panel rounded-3xl border border-dashed border-white/10">
             Não foi possível carregar lugares via IA.
          </div>
        )}
      </div>

      {/* Mapa */}
      <div className="mt-12">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-lg font-medium text-white flex items-center gap-2"><MapPin className="w-5 h-5 text-pink-400" /> Mapa do Roteiro</h4>
          <button 
            onClick={() => setMapMode(m => m === 'cards' ? 'map' : 'cards')}
            className="text-sm px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white transition-colors"
          >
            Ver em {mapMode === 'cards' ? 'Mapa' : 'Lista'}
          </button>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="glass-panel rounded-3xl overflow-hidden col-span-1 lg:col-span-3 h-[500px]">
              <ExploreMap destination={destination} activities={activities} />
            </div>
        </div>
      </div>

    </motion.div>
  );
}
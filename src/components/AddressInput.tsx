import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AddressInputProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  icon?: React.ReactNode;
  className?: string;
}

export const AddressInput: React.FC<AddressInputProps> = ({ 
  value, 
  onChange, 
  placeholder = "Digite o destino...", 
  icon = <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />,
  className = ""
}) => {
  const [query, setQuery] = useState(value);
  const [results, setResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout>();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchAddresses = async (searchQuery: string) => {
    if (!searchQuery.trim() || searchQuery.length < 3) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    setIsLoading(true);
    try {
      // Buscando dados pelo proxy
      const response = await fetch(`/api/geocode?q=${encodeURIComponent(searchQuery)}`);
      
      if (!response.ok) throw new Error("Erro na API de busca");
      
      const data = await response.json();
      
      // O Nominatim já devolve os dados prontos, só precisamos formatar para o menu
      const formattedResults = data.map((item: any) => ({
        display_name: item.display_name,
        // Podemos salvar coordenadas futuras se você quiser colocar no mapa depois
        lat: item.lat, 
        lon: item.lon
      }));

      setResults(formattedResults);
      setIsOpen(formattedResults.length > 0);
    } catch (error) {
      console.error("Error fetching address:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    onChange(val);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchAddresses(val);
    }, 600); // Aumentei um pouquinho o tempo de espera para não sobrecarregar a API
  };

  const handleSelect = (item: any) => {
    // Pega apenas o nome principal e a cidade para não ficar um texto gigante no input
    const parts = item.display_name.split(',');
    const shortName = parts.length > 2 ? `${parts[0].trim()}, ${parts[1].trim()}` : item.display_name;
    
    setQuery(shortName);
    onChange(shortName);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={containerRef}>
      {icon}
      <input 
        type="text" 
        value={query}
        onChange={handleInputChange}
        onFocus={() => {
          if (results.length > 0) setIsOpen(true);
        }}
        placeholder={placeholder}
        className={className || "w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white placeholder:text-white/30 focus:outline-none focus:border-pink-500/50 focus:bg-white/10 transition-all font-medium"}
      />
      
      {isLoading && (
        <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 animate-spin" />
      )}

      <AnimatePresence>
        {isOpen && results.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute z-[100] mt-2 w-full bg-slate-900 border border-white/10 rounded-xl shadow-xl shadow-black/50 overflow-hidden"
          >
            {results.map((item, index) => (
              <button
                key={index}
                onClick={(e) => {
                  e.preventDefault();
                  handleSelect(item);
                }}
                className="w-full text-left px-4 py-3 hover:bg-white/5 border-b border-white/5 last:border-0 transition-colors flex items-start gap-3"
              >
                <MapPin className="w-4 h-4 text-pink-400 mt-1 shrink-0" />
                <span className="text-sm text-white/80 line-clamp-2">{item.display_name}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
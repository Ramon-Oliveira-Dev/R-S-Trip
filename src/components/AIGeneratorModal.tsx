import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  MapPin,
  Calendar,
  Wallet,
  X,
  Send,
  Clock,
  ChevronRight,
  ChevronLeft,
  Map,
  Coffee,
  Bed,
  Heart,
  Building,
  Mountain,
  Utensils,
  Sun,
  BookOpen,
  Sunset,
  Activity,
  Flame,
  Hotel,
  Home,
  Coins,
  Compass,
} from "lucide-react";
import { AddressInput } from "./AddressInput";
import { PlaneLoader } from "./PlaneLoader";

interface SetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (data: any) => void;
  coupleData?: any;
}

export const AIGeneratorModal: React.FC<SetupModalProps> = ({
  isOpen,
  onClose,
  onGenerate,
  coupleData,
}) => {
  const [step, setStep] = useState(1);
  const totalSteps = 3;

  const users = coupleData?.users || [];
  const p1Name = users[0]?.name || "Ramón";
  const p2Name = users[1]?.name || "Sarah";
  const coupleName = `${p1Name} & ${p2Name}`;

  const [destination, setDestination] = useState("");

  // Date handling
  const todayDate = new Date().toISOString().split("T")[0];
  const nextWeekDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];
  const [startDate, setStartDate] = useState(todayDate);
  const [endDate, setEndDate] = useState(nextWeekDate);

  const [vibe, setVibe] = useState<string[]>(["Romântico e Relaxante"]);
  const [budget, setBudget] = useState("Moderado");
  const [pace, setPace] = useState("Equilibrado");
  const [accommodation, setAccommodation] = useState("Hotel Boutique");
  const [definedAccommodation, setDefinedAccommodation] = useState("");

  const [arrivalTime, setArrivalTime] = useState("");
  const [departureTime, setDepartureTime] = useState("");
  const [transportMode, setTransportMode] = useState("");
  const [interests, setInterests] = useState("");

  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = () => {
    setIsGenerating(true);

    // Calculate days
    const start = new Date(startDate);
    const end = new Date(endDate);
    const timeDiff = end.getTime() - start.getTime();
    const calculatedDays = Math.max(
      1,
      Math.ceil(timeDiff / (1000 * 3600 * 24)),
    );

    // Simulate API Call visual effect
    setTimeout(() => {
      setIsGenerating(false);
      onGenerate({
        destination,
        days: calculatedDays,
        startDate,
        endDate,
        arrivalTime,
        departureTime,
        transportMode,
        interests,
        vibe: vibe.join(", "),
        budget,
        pace,
        accommodation,
        definedAccommodation,
      });
      onClose();
      setStep(1);
    }, 2500);
  };

  const getVibeIcon = (v: string) => {
    switch (v) {
      case "Romântico e Relaxante":
        return (
          <Heart className="w-4 h-4 text-pink-400 group-hover:scale-110 transition-transform" />
        );
      case "Exploradores Urbanos":
        return (
          <Building className="w-4 h-4 text-blue-400 group-hover:scale-110 transition-transform" />
        );
      case "Aventura Implacável":
        return (
          <Mountain className="w-4 h-4 text-amber-500 group-hover:scale-110 transition-transform" />
        );
      case "Gastronomia & Vinhos":
        return (
          <Utensils className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
        );
      case "Praia & Sol":
        return (
          <Sun className="w-4 h-4 text-yellow-400 group-hover:scale-110 transition-transform" />
        );
      case "Cultural e Histórico":
        return (
          <BookOpen className="w-4 h-4 text-purple-400 group-hover:scale-110 transition-transform" />
        );
      default:
        return <Compass className="w-4 h-4 text-slate-400" />;
    }
  };

  const getBudgetIcon = (b: string) => {
    switch (b) {
      case "Econômico":
        return <Coins className="w-4 h-4 text-emerald-450" />;
      case "Moderado":
        return <Wallet className="w-4 h-4 text-sky-400" />;
      case "Conforto":
        return <Sparkles className="w-4 h-4 text-indigo-400" />;
      case "Luxo Desmedido":
        return <Sparkles className="w-4 h-4 text-pink-400 fill-pink-500/20" />;
      default:
        return <Wallet className="w-4 h-4" />;
    }
  };

  const getPaceIcon = (p: string) => {
    switch (p) {
      case "Relaxado":
        return <Sunset className="w-4 h-4 text-emerald-400" />;
      case "Equilibrado":
        return <Activity className="w-4 h-4 text-sky-400" />;
      case "Agitado":
        return <Flame className="w-4 h-4 text-orange-500" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  const getAccommodationIcon = (a: string) => {
    switch (a) {
      case "Hotel Boutique":
        return <Hotel className="w-4 h-4 text-pink-400" />;
      case "Resort":
        return <Sparkles className="w-4 h-4 text-teal-400" />;
      case "Airbnb/Casa":
        return <Home className="w-4 h-4 text-sky-400" />;
      case "Econômico":
        return <Coins className="w-4 h-4 text-slate-400" />;
      default:
        return <Hotel className="w-4 h-4" />;
    }
  };

  const vibes = [
    "Romântico e Relaxante",
    "Exploradores Urbanos",
    "Aventura Implacável",
    "Gastronomia & Vinhos",
    "Praia & Sol",
    "Cultural e Histórico",
  ];
  const budgets = ["Econômico", "Moderado", "Conforto", "Luxo Desmedido"];
  const paces = ["Relaxado", "Equilibrado", "Agitado"];
  const accommodations = [
    "Hotel Boutique",
    "Resort",
    "Airbnb/Casa",
    "Econômico",
  ];

  const nextStep = () => setStep((s) => Math.min(s + 1, totalSteps));
  const prevStep = () => setStep((s) => Math.max(s - 1, 1));

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 overflow-y-auto backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/80"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-full max-w-2xl bg-slate-950/40 border border-white/10 backdrop-blur-2xl rounded-3xl overflow-hidden max-h-[90vh] sm:max-h-[85vh] flex flex-col shrink-0"
          >
            {/* Glowing borders internal effect */}
            <div className="absolute inset-0 rounded-3xl border border-white/5 pointer-events-none transition-colors duration-500"></div>

            {/* Header */}
            <div className="flex justify-between items-center p-5 md:p-6 relative z-10 shrink-0 border-b border-white/5 bg-slate-900/30">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center shadow-[0_0_20px_rgba(236,72,153,0.4)]">
                  <Sparkles className="w-5 h-5 text-white animate-spin-slow" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-serif italic font-semibold text-white">
                    Nova Aventura Inteligente
                  </h2>
                  {!isGenerating && (
                    <p className="text-[11px] text-pink-300 font-medium">
                      Passo {step} de {totalSteps} — Personalizando a Viagem
                    </p>
                  )}
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-white/10 text-white/50 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Body */}
            <div className="relative z-10 p-5 md:p-6 overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent flex-1 space-y-4">
              {isGenerating ? (
                <div className="py-12 flex flex-col items-center justify-center text-center space-y-4 min-h-[300px]">
                  <PlaneLoader text="A IA está traçando a rota romântica ideal..." />
                  <p className="text-xs text-purple-200/50 max-w-sm mx-auto">
                    Analisando o clima de {destination || "Gramado"}, filtrando
                    pontos românticos locais e preparando acomodações do tipo{" "}
                    {accommodation}.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Progress Indicator */}
                  <div className="flex gap-2">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className={`h-1 flex-1 rounded-full transition-colors duration-300 ${i <= step ? "bg-gradient-to-r from-pink-500 to-purple-500 shadow-[0_0_10px_rgba(236,72,153,0.5)]" : "bg-white/10"}`}
                      />
                    ))}
                  </div>

                  <AnimatePresence mode="wait">
                    {/* STEP 1: DESTINATION & DATES */}
                    {step === 1 && (
                      <motion.div
                        key="step1"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-4"
                      >
                        <div className="flex items-center gap-2 text-pink-300">
                          <Map className="w-4 h-4 shrink-0" />
                          <h3 className="font-semibold text-sm uppercase tracking-wider">
                            O Básico da Viagem
                          </h3>
                        </div>

                        {/* Destination Input */}
                        <div className="space-y-1">
                          <label className="text-[10px] font-semibold text-pink-300/80 uppercase tracking-widest block">
                            Destino Principal
                          </label>
                          <AddressInput
                            value={destination}
                            onChange={setDestination}
                            placeholder={`Para onde vão ${coupleName}? Gramado, Paris...`}
                          />
                        </div>

                        {/* Dates and Times in 1 row on bigger screens to avoid vertical scroll */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {/* Start */}
                          <div className="space-y-3 p-4 rounded-2.5xl bg-white/5 border border-white/5">
                            <div>
                              <label className="text-[10px] font-semibold text-pink-300/85 uppercase tracking-widest mb-1.5 block">
                                Embarque / Saída
                              </label>
                              <div className="relative">
                                <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-white/40" />
                                <input
                                  type="date"
                                  value={startDate}
                                  onChange={(e) => setStartDate(e.target.value)}
                                  className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-2 pl-10 pr-3 text-xs text-white focus:outline-none focus:border-pink-500/50 focus:bg-slate-900 transition-all font-medium [color-scheme:dark]"
                                />
                              </div>
                            </div>
                            <div>
                              <label className="text-[10px] font-semibold text-pink-300/80 uppercase tracking-widest mb-1.5 block">
                                Hora da Chegada lá (Opcional)
                              </label>
                              <div className="relative">
                                <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-white/40" />
                                <input
                                  type="time"
                                  value={arrivalTime}
                                  onChange={(e) =>
                                    setArrivalTime(e.target.value)
                                  }
                                  className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-2 pl-10 pr-3 text-xs text-white focus:outline-none focus:border-purple-500/50 focus:bg-slate-900 transition-all font-medium [color-scheme:dark]"
                                />
                              </div>
                            </div>
                          </div>

                          {/* End */}
                          <div className="space-y-3 p-4 rounded-2.5xl bg-white/5 border border-white/5">
                            <div>
                              <label className="text-[10px] font-semibold text-pink-300/85 uppercase tracking-widest mb-1.5 block">
                                Retorno / Volta
                              </label>
                              <div className="relative">
                                <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-white/40" />
                                <input
                                  type="date"
                                  value={endDate}
                                  min={startDate}
                                  onChange={(e) => setEndDate(e.target.value)}
                                  className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-2 pl-10 pr-3 text-xs text-white focus:outline-none focus:border-pink-500/50 focus:bg-slate-900 transition-all font-medium [color-scheme:dark]"
                                />
                              </div>
                            </div>
                            <div>
                              <label className="text-[10px] font-semibold text-pink-300/80 uppercase tracking-widest mb-1.5 block">
                                Hora do Retorno (Opcional)
                              </label>
                              <div className="relative">
                                <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-white/40" />
                                <input
                                  type="time"
                                  value={departureTime}
                                  onChange={(e) =>
                                    setDepartureTime(e.target.value)
                                  }
                                  className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-2 pl-10 pr-3 text-xs text-white focus:outline-none focus:border-purple-500/50 focus:bg-slate-900 transition-all font-medium [color-scheme:dark]"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {/* STEP 2: VIBE, PACE, BUDGET, TRANSPORT */}
                    {step === 2 && (
                      <motion.div
                        key="step2"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-4"
                      >
                        <div className="flex items-center gap-2 text-purple-300">
                          <Coffee className="w-4 h-4" />
                          <h3 className="font-semibold text-sm uppercase tracking-wider">
                            Estilo e Vibe
                          </h3>
                        </div>

                        {/* Transport Mode */}
                        <div>
                          <label className="text-[10px] font-semibold text-purple-300/85 uppercase tracking-widest mb-1.5 block">
                            Meio de Transporte Principal
                          </label>
                          <div className="flex flex-wrap gap-2">
                            {["Avião", "Carro", "Ônibus", "Independente"].map(
                              (t) => (
                                <button
                                  key={t}
                                  onClick={() =>
                                    setTransportMode(
                                      t === "Independente" ? "" : t,
                                    )
                                  }
                                  className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all border ${transportMode === t || (t === "Independente" && transportMode === "") ? "bg-pink-500/25 border-pink-500/65 text-pink-100 shadow-[0_0_15px_rgba(236,72,153,0.15)] scale-[1.01]" : "bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:border-white/20"}`}
                                >
                                  {t}
                                </button>
                              ),
                            )}
                          </div>
                        </div>

                        {/* Couple's Vibe */}
                        <div>
                          <label className="text-[10px] font-semibold text-purple-300/85 uppercase tracking-widest mb-1.5 block">
                            Vibe do Casal (Escolha quantas desejar)
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {vibes.map((v) => {
                              const isSelected = vibe.includes(v);
                              return (
                                <button
                                  key={v}
                                  onClick={() =>
                                    setVibe((prev) =>
                                      isSelected
                                        ? prev.filter((item) => item !== v)
                                        : [...prev, v],
                                    )
                                  }
                                  className={`group flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all border text-left ${isSelected ? "bg-purple-500/25 border-purple-500/65 text-purple-100 shadow-[0_0_15px_rgba(168,85,247,0.15)] scale-[1.01]" : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:border-white/20"}`}
                                >
                                  {getVibeIcon(v)}
                                  <span className="truncate">{v}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Pace & Budget Side-by-Side (Compact) */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="text-[10px] font-semibold text-purple-300/85 uppercase tracking-widest mb-1.5 block">
                              Ritmo Diário
                            </label>
                            <div className="flex flex-col gap-1.5">
                              {paces.map((p) => (
                                <button
                                  key={p}
                                  onClick={() => setPace(p)}
                                  className={`flex items-center gap-2 py-1.5 px-3 text-left rounded-xl text-xs transition-all border ${pace === p ? "bg-pink-500/25 border-pink-500/65 text-pink-100 font-semibold shadow-[0_0_10px_rgba(236,72,153,0.1)] scale-[1.01]" : "bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:border-white/20"}`}
                                >
                                  {getPaceIcon(p)}
                                  <span>{p}</span>
                                </button>
                              ))}
                            </div>
                          </div>

                          <div>
                            <label className="text-[10px] font-semibold text-purple-300/85 uppercase tracking-widest mb-1.5 block">
                              Orçamento Geral
                            </label>
                            <div className="flex flex-col gap-1.5">
                              {budgets.map((b) => (
                                <button
                                  key={b}
                                  onClick={() => setBudget(b)}
                                  className={`flex items-center gap-2 py-1.5 px-3 text-left rounded-xl text-xs transition-all border ${budget === b ? "bg-purple-500/25 border-purple-500/65 text-purple-100 font-semibold shadow-[0_0_10px_rgba(168,85,247,0.1)] scale-[1.01]" : "bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:border-white/20"}`}
                                >
                                  {getBudgetIcon(b)}
                                  <span>{b}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {/* STEP 3: ACCOMMODATION & INTERESTS */}
                    {step === 3 && (
                      <motion.div
                        key="step3"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-4"
                      >
                        <div className="flex items-center gap-2 text-indigo-300">
                          <Bed className="w-4 h-4" />
                          <h3 className="font-semibold text-sm uppercase tracking-wider">
                            Hospedagem & Detalhes
                          </h3>
                        </div>

                        {/* Accommodation */}
                        <div>
                          <label className="text-[10px] font-semibold text-indigo-300/85 uppercase tracking-widest mb-1.5 block">
                            Estilo de Hospedagem Preferido
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            {accommodations.map((a) => (
                              <button
                                key={a}
                                onClick={() => setAccommodation(a)}
                                className={`flex items-center gap-2 py-2 px-3 rounded-xl text-xs transition-all border ${accommodation === a ? "bg-indigo-500/25 border-indigo-500/65 text-indigo-100 font-semibold shadow-[0_0_15px_rgba(99,102,241,0.15)] scale-[1.01]" : "bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:border-white/20"}`}
                              >
                                {getAccommodationIcon(a)}
                                <span>{a}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Defined Accommodation Input */}
                        <div className="space-y-1">
                          <label className="text-[10px] font-semibold text-indigo-300/85 uppercase tracking-widest block">
                            Já reservaram algum lugar? (Opcional)
                          </label>
                          <div className="relative">
                            <AddressInput
                              value={definedAccommodation}
                              onChange={setDefinedAccommodation}
                              placeholder="Tente procurar o nome do hotel, hostel ou pousada..."
                              className="w-full bg-slate-900/65 border border-white/10 rounded-xl py-2 px-3 text-xs text-white"
                            />
                          </div>
                        </div>

                        {/* Interests/Restrictions */}
                        <div className="space-y-1">
                          <label className="text-[10px] font-semibold text-indigo-300/85 uppercase tracking-widest block">
                            Preferências de {coupleName} (Opcional)
                          </label>
                          <textarea
                            value={interests}
                            onChange={(e) => setInterests(e.target.value)}
                            placeholder="Ex: Amamos cafés clássicos, queremos jantares românticos regados a vinho..."
                            rows={2.5}
                            className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-2 px-3 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-pink-500/50 resize-none font-medium"
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Footer / Actions */}
            {!isGenerating && (
              <div className="p-4 md:p-5 border-t border-white/5 flex gap-3 relative z-10 shrink-0 bg-slate-900/85 backdrop-blur-md">
                {step > 1 && (
                  <button
                    onClick={prevStep}
                    className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-semibold text-white transition-all flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    <span>Voltar</span>
                  </button>
                )}

                {step < totalSteps ? (
                  <button
                    onClick={nextStep}
                    disabled={step === 1 && !destination}
                    className="flex-1 group relative inline-flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 border border-pink-500/30 rounded-xl text-xs font-bold text-white transition-all disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
                  >
                    <span>Avançar</span> <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={handleGenerate}
                    disabled={!destination}
                    className="flex-1 group relative inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-pink-600 to-indigo-600 rounded-xl text-xs font-bold text-white transition-all hover:scale-[1.01] active:scale-98 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
                  >
                    <span>Criar Itinerário Mágico</span>{" "}
                    <Send className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

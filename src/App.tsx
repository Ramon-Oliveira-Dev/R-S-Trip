/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Timeline } from "./components/Timeline";
import { AIGeneratorModal } from "./components/AIGeneratorModal";
import { ManualTripModal } from "./components/ManualTripModal";
import { SplashScreen } from "./components/SplashScreen";
import { Navbar } from "./components/Navbar";
import { generateTripItinerary, TripPlan } from "./services/ai";
import {
  initDB,
  saveTripPlan,
  fetchItineraries,
  fetchLatestTrip,
} from "./services/trips";
import { ExploreMap } from "./components/ExploreMap";
import { ExploreView } from "./components/ExploreView";
import { MemoriesAlbum } from "./components/MemoriesAlbum";
import { MyTrips } from "./components/MyTrips";
import { BottomNav } from "./components/BottomNav";
import { PlaneLoader } from "./components/PlaneLoader";
import { HomeView } from "./components/HomeView";
import { CreateTripView } from "./components/CreateTripView";
import { SettingsView } from "./components/SettingsView";
import { OfflineSyncCenter } from "./components/OfflineSyncCenter";
import { SmartAlertsHub } from "./components/SmartAlertsHub";
import {
  Sparkles,
  MapPin,
  Heart,
  Compass,
  Image as ImageIcon,
  Menu,
  Bell,
  Loader2,
  Calendar,
  Map,
  CheckSquare,
  DollarSign,
  WifiOff,
  CloudLightning,
  ShieldAlert,
  Users,
  Plane,
  Settings,
  Receipt,
  Camera,
  Play,
  RotateCcw,
  Download,
  AlertTriangle,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<
    "home" | "my-trips" | "create" | "current-trip" | "settings" | "alerts"
  >("home");
  const [currentTripSubTab, setCurrentTripSubTab] = useState<
    "planning" | "execution" | "memories"
  >("planning");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);

  const [showMap, setShowMap] = useState(false);
  const [destination, setDestination] = useState(""); // Dynamic from Gen
  const [coupleData, setCoupleData] = useState<any>(null);
  const [activeTrip, setActiveTrip] = useState<any>(null);

  // Simulated initial activities derived from our mock Gemini generation
  const [activities, setActivities] = useState<any[]>([]);
  const [tripId, setTripId] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isGeneratingTrip, setIsGeneratingTrip] = useState(false);
  useEffect(() => {
    async function loadDB() {
      setIsInitializing(true);
      try {
        const data = await initDB();
        if (data) {
          setCoupleData(data);

          if (data.couple?.id) {
            const latestTrip = await fetchLatestTrip(data.couple.id);
            if (latestTrip) {
              setDestination(latestTrip.destination || "Viagem");
              setTripId(latestTrip.id);
              setActiveTrip(latestTrip);
              try {
                const items = await fetchItineraries(latestTrip.id);
                setActivities(
                  items.map((it: any) => ({
                    id: it.id,
                    dayNumber: it.day_number,
                    time: it.activity_time?.slice(0, 5) || "12:00",
                    title: it.title,
                    locationName: it.location_name || "",
                    description: it.description || "",
                    estimatedCost: it.estimated_cost || 0,
                    memories: it.memories || [],
                  })),
                );
              } catch (e) {
                console.error("Failed to load itineraries", e);
              }
            }
          }
        }
      } catch (err) {
        console.error("Failed to init DB", err);
      } finally {
        setIsInitializing(false);
      }
    }
    loadDB();
  }, []);

  const handleGenerate = async (data: any) => {
    setIsGeneratingTrip(true);
    setDestination(data.destination);

    try {
      const userProfiles = coupleData?.users || [];
      const p1Name = userProfiles[0]?.name || 'Ramón';
      const p2Name = userProfiles[1]?.name || 'Sarah';

      // 1. Generate via AI
      const plan = await generateTripItinerary({
        destination: data.destination,
        days: data.days,
        startDate: data.startDate,
        endDate: data.endDate,
        budget: data.budget,
        coupleStyle: data.vibe,
        pace: data.pace,
        accommodation: data.accommodation,
        arrivalTime: data.arrivalTime,
        departureTime: data.departureTime,
        transportMode: data.transportMode,
        interests: data.interests,
        definedAccommodation: data.definedAccommodation,
        coupleName: `${p1Name} & ${p2Name}`,
      });

      let newActivities: any[] = [];
      let currentCoupleData = coupleData;
      if (!currentCoupleData?.couple) {
        currentCoupleData = await initDB();
        if (currentCoupleData) {
          setCoupleData(currentCoupleData);
        }
      }

      if (currentCoupleData?.couple) {
        try {
          // 2. Save to Supabase
          let validStartDate = new Date();
          if (data.startDate) {
            const parsed = new Date(data.startDate);
            if (!isNaN(parsed.getTime())) validStartDate = parsed;
          }
          let validEndDate = new Date(
            validStartDate.getTime() + (data.days || 1) * 24 * 60 * 60 * 1000,
          );
          if (data.endDate) {
            const parsed = new Date(data.endDate);
            if (!isNaN(parsed.getTime())) validEndDate = parsed;
          }

          const trip = await saveTripPlan(
            currentCoupleData.couple.id,
            plan,
            validStartDate.toISOString().split("T")[0],
            validEndDate.toISOString().split("T")[0],
          );
          setTripId(trip.id);
          setActiveTrip(trip);

          // 3. Fetch from DB
          const freshItineraries = await fetchItineraries(trip.id);

          newActivities = freshItineraries.map((it: any) => ({
            id: it.id,
            dayNumber: it.day_number,
            time: it.activity_time?.slice(0, 5) || "All Day",
            title: it.title,
            locationName: it.location_name || "",
            description: it.description || "",
            estimatedCost: it.estimated_cost || 0,
            memories: it.memories || [],
          }));
        } catch (dbError) {
          console.warn("DB Save failed, falling back to local state", dbError);
        }
      }

      // Fallback if DB couldn't be saved or coupleData is null
      if (newActivities.length === 0) {
        newActivities = plan.itinerary.map((it: any, index: number) => ({
          id: `temp-${index}`,
          dayNumber: it.dayNumber,
          time: it.time || "All Day",
          title: it.title,
          locationName: it.locationName || "",
          description: it.description || "",
          estimatedCost: it.estimatedCost || 0,
          memories: [],
        }));
      }

      setActivities(newActivities);
      setActiveTab("current-trip");
      setCurrentTripSubTab("planning");
    } catch (err: any) {
      console.error("Failed to generate and save trip", err);
      alert(`Houve um erro: ${err.message || "Verifique sua conexão."}`);
    } finally {
      setIsGeneratingTrip(false);
    }
  };

  const handleManualCreate = async (newDestination: string) => {
    setDestination(newDestination);
    setActivities([]);

    let currentCouple = coupleData?.couple;
    if (!currentCouple) {
      const data = await initDB();
      if (data) {
        setCoupleData(data);
        currentCouple = data.couple;
      }
    }

    if (currentCouple) {
      try {
        const startDate = new Date().toISOString().split("T")[0];
        const trip = await saveTripPlan(
          currentCouple.id,
          { destination: newDestination, summary: "", itinerary: [] },
          startDate,
          startDate,
        );
        setTripId(trip.id);
        setActiveTrip(trip);
        setActiveTab("current-trip");
        setCurrentTripSubTab("planning");
      } catch (e) {
        console.error("Could not create empty trip", e);
      }
    }
  };

  const formatTripDates = (start?: string, end?: string) => {
    if (!start) return "";
    try {
      const ds = new Date(start);
      const de = end ? new Date(end) : ds;
      const sStr = ds
        .toLocaleDateString("pt-BR", { day: "numeric", month: "short" })
        .replace(" de ", "/");
      const eStr = de
        .toLocaleDateString("pt-BR", { day: "numeric", month: "short" })
        .replace(" de ", "/");
      return sStr === eStr ? sStr : `${sStr} - ${eStr}`;
    } catch (e) {
      return "";
    }
  };

  return (
    <>
      <AnimatePresence>
        {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
      </AnimatePresence>

      {!showSplash && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
          className="relative min-h-screen bg-slate-950 font-sans selection:bg-pink-500/30 overflow-x-hidden"
        >
          {/* Animated Orbs Background (Roxo Elétrico, Rosa Quartzo, Azul Crepúsculo) */}
          <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
            <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-purple-900/40 mix-blend-screen filter blur-[100px] opacity-70 animate-blob"></div>
            <div className="absolute top-[20%] right-[-10%] w-[400px] h-[400px] rounded-full bg-indigo-900/40 mix-blend-screen filter blur-[100px] opacity-70 animate-blob animation-delay-2000"></div>
            <div className="absolute bottom-[-20%] left-[20%] w-[600px] h-[600px] rounded-full bg-pink-900/30 mix-blend-screen filter blur-[120px] opacity-60 animate-blob animation-delay-4000"></div>

            {/* Subtle grid overlay for texture */}
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.15] pointer-events-none mix-blend-overlay"></div>
          </div>

          {/* Nav & Action */}
          <Navbar coupleData={coupleData} setActiveTab={setActiveTab} />

          {/* Main Content Area */}
          <div className="relative z-10 pt-20 pb-28 flex flex-col items-center w-full flex-1">
            {/* Render Views based on activeTab */}

            {activeTab === "home" && coupleData?.couple?.id && (
              <>
                {/* Dashboard Header / Action */}
                <div className="w-full max-w-5xl px-4 sm:px-8 flex flex-col sm:flex-row justify-between items-center sm:items-end gap-4 mb-6">
                  <div className="text-center sm:text-left animate-fade-in">
                    <h1 className="text-2xl sm:text-3xl font-light text-white/80 mb-1">
                      Bem-vindos,{" "}
                      <span className="font-semibold text-white">
                        {coupleData?.users?.[0]?.name} &{" "}
                        {coupleData?.users?.[1]?.name}
                      </span>
                    </h1>
                    <p className="text-slate-400 text-sm sm:text-base">
                      Prontos para explorar o mundo juntos?
                    </p>
                  </div>
                </div>

                <HomeView
                  coupleId={coupleData.couple.id}
                  coupleData={coupleData}
                  activeTrip={activeTrip}
                  onSelectTrip={(trip, acts) => {
                    setTripId(trip.id);
                    setActiveTrip(trip);
                    setDestination(trip.destination);
                    setActivities(acts);
                    setActiveTab("current-trip");
                    setCurrentTripSubTab("planning");
                  }}
                  setActiveTab={setActiveTab}
                />
              </>
            )}

            {/* Content based on whether a trip is active */}
            {activeTab === "my-trips" && (
              <>
                {/* Standard Dashboard Header */}
                <div className="w-full max-w-5xl px-4 sm:px-8 flex flex-col sm:flex-row justify-between items-center sm:items-end gap-4 mb-6 animate-fade-in">
                  <div className="text-center sm:text-left">
                    <h1 className="text-2xl sm:text-3xl font-light text-white/80 mb-1">
                      Viagens Realizadas
                    </h1>
                    <p className="text-slate-400 text-sm sm:text-base">
                      Nossas memórias inesquecíveis pelo mundo.
                    </p>
                  </div>
                </div>

                {coupleData?.couple?.id && (
                  <MyTrips
                    coupleId={coupleData.couple.id}
                    onSelectTrip={(trip, acts) => {
                      setTripId(trip.id);
                      setActiveTrip(trip);
                      setDestination(trip.destination);
                      setActivities(acts);
                      setActiveTab("current-trip");
                      setCurrentTripSubTab("planning");
                    }}
                  />
                )}
              </>
            )}

            {activeTab === "create" && (
              <CreateTripView
                onOpenIA={() => setIsModalOpen(true)}
                onOpenManual={() => setIsManualModalOpen(true)}
              />
            )}

            {activeTab === "settings" && (
              <SettingsView
                coupleData={coupleData}
                onUpdateCoupleData={(newData: any) => setCoupleData(newData)}
              />
            )}

            {activeTab === "alerts" && (
              <div className="w-full max-w-5xl px-4 sm:px-8 space-y-6">
                <div className="text-center sm:text-left mb-6">
                  <h1 className="text-3xl font-serif text-white tracking-tight">
                    Centro de Notificações Inteligentes
                  </h1>
                  <p className="text-slate-400 text-sm mt-1">
                    Acompanhem os alertas financeiros da união, briefings
                    logísticos locais e simulação de notificações.
                  </p>
                </div>
                <SmartAlertsHub
                  activeTrip={activeTrip}
                  activities={activities}
                  coupleId={coupleData?.couple?.id || "demo-couple"}
                />
              </div>
            )}

            {activeTab === "current-trip" &&
              (destination ? (
                <>
                  {/* Dynamic Image Hero Banner generated specifically for the Destination */}
                  <div className="w-full max-w-5xl px-4 sm:px-8 mb-8">
                    <div className="relative w-full h-64 sm:h-80 rounded-3xl overflow-hidden glass-panel group">
                      <div className="absolute inset-0 bg-black/30 z-10 mix-blend-overlay"></div>
                      {/* Gradient overlay to blend bottom into background */}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent z-20"></div>
                      <img
                        src={`https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1600&q=80`}
                        alt={destination}
                        className="absolute w-full h-full object-cover z-0 transition-transform duration-1000 group-hover:scale-105"
                      />
                      <div className="absolute top-6 right-6 z-30 flex -space-x-4">
                        {coupleData?.users &&
                          coupleData.users.map((user: any, i: number) => (
                            <div
                              key={user.id}
                              className="w-12 h-12 rounded-full border-[3px] border-slate-950/50 overflow-hidden bg-slate-800 shadow-lg relative z-10"
                            >
                              {user.avatar_url ? (
                                <img
                                  src={user.avatar_url}
                                  alt={user.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-lg font-bold bg-gradient-to-br from-pink-500 to-purple-500 text-white">
                                  {user.name.charAt(0)}
                                </div>
                              )}
                            </div>
                          ))}
                      </div>

                      <div className="absolute bottom-8 left-8 z-30">
                        <h2 className="text-5xl sm:text-7xl font-serif text-white tracking-tighter drop-shadow-lg mb-2">
                          {destination}
                        </h2>
                        <div className="flex items-center gap-4 text-white/90">
                          {activeTrip && (
                            <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 text-sm">
                              <Calendar className="w-4 h-4 text-pink-400" />
                              {formatTripDates(
                                activeTrip.start_date,
                                activeTrip.end_date,
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Sub tabs design inside active travel view (Itinerário, Explorar, Memories) */}
                  <div className="w-full max-w-5xl mx-auto px-4 mb-8 flex gap-2 sm:gap-4 overflow-x-auto pb-2 custom-scrollbar justify-start">
                    <button
                      onClick={() => setCurrentTripSubTab("planning")}
                      className={`flex whitespace-nowrap items-center gap-2 px-5 py-2.5 rounded-2xl border text-xs sm:text-sm font-medium shadow-sm transition-all duration-300 ${
                        currentTripSubTab === "planning"
                          ? "bg-pink-500/20 text-pink-200 border-pink-500/40 shadow-[0_0_15px_rgba(236,72,153,0.1)]"
                          : "bg-white/5 border-white/10 hover:bg-white/10 text-slate-300"
                      }`}
                    >
                      📍 Itinerário
                    </button>
                    <button
                      onClick={() => setCurrentTripSubTab("execution")}
                      className={`flex whitespace-nowrap items-center gap-2 px-5 py-2.5 rounded-2xl border text-xs sm:text-sm font-medium shadow-sm transition-all duration-300 ${
                        currentTripSubTab === "execution"
                          ? "bg-pink-500/20 text-pink-200 border-pink-500/40 shadow-[0_0_15px_rgba(236,72,153,0.1)]"
                          : "bg-white/5 border-white/10 hover:bg-white/10 text-slate-300"
                      }`}
                    >
                      🧭 Explorar
                    </button>
                    <button
                      onClick={() => setCurrentTripSubTab("memories")}
                      className={`flex whitespace-nowrap items-center gap-2 px-5 py-2.5 rounded-2xl border text-xs sm:text-sm font-medium shadow-sm transition-all duration-300 ${
                        currentTripSubTab === "memories"
                          ? "bg-pink-500/20 text-pink-200 border-pink-500/40 shadow-[0_0_15px_rgba(236,72,153,0.1)]"
                          : "bg-white/5 border-white/10 hover:bg-white/10 text-slate-300"
                      }`}
                    >
                      📷 Lembranças
                    </button>
                    <button
                      onClick={() => window.print()}
                      className="flex whitespace-nowrap items-center gap-2 px-5 py-2.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 text-white text-xs sm:text-sm font-medium shadow-sm transition-colors ml-auto sm:ml-0"
                    >
                      🖨️ Exportar PDF
                    </button>
                  </div>

                  {/* Sub-Tabs View Controllers */}
                  {currentTripSubTab === "planning" &&
                    (isGeneratingTrip ? (
                      <div className="w-full max-w-5xl px-4 sm:px-8 py-24 flex flex-col items-center justify-center min-h-[40vh]">
                        <PlaneLoader text="A IA está desenhando cada detalhe da sua viagem...\nIsto pode demorar alguns segundos, o romance exige tempo." />
                      </div>
                    ) : (
                      <div className="w-full">
                        <Timeline
                          activities={activities}
                          destination={destination}
                          setActivities={setActivities}
                          tripId={tripId}
                          setDestination={setDestination}
                          activeTrip={activeTrip}
                          onClose={(isCompleted) => {
                            setDestination("");
                            setTripId(null);
                            setActivities([]);
                            setActiveTrip(null);
                            if (isCompleted) {
                              setActiveTab("my-trips");
                            } else {
                              setActiveTab("home");
                            }
                          }}
                        />
                      </div>
                    ))}

                  {currentTripSubTab === "execution" && (
                    <ExploreView
                      destination={destination}
                      activities={activities}
                      tripId={tripId || ""}
                    />
                  )}

                  {currentTripSubTab === "memories" &&
                    coupleData?.couple?.id && (
                      <MemoriesAlbum
                        coupleId={coupleData.couple.id}
                        initialSelectedTrip={activeTrip}
                      />
                    )}
                </>
              ) : (
                <div className="w-full max-w-5xl px-4 sm:px-8 flex-1 flex flex-col items-center justify-center border border-dashed border-white/10 rounded-3xl bg-white/5 py-10">
                  <Compass className="w-12 h-12 text-white/20 mb-4" />
                  <h3 className="text-xl sm:text-2xl font-serif text-white/80">
                    Nenhum roteiro ativo
                  </h3>
                  <p className="text-slate-400 mt-2 text-center max-w-md text-sm sm:text-base">
                    Gerem um novo roteiro com IA ou comecem um manualmente para
                    iniciar o planejamento da viagem de vocês.
                  </p>
                </div>
              ))}
          </div>

          <AIGeneratorModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onGenerate={handleGenerate}
            coupleData={coupleData}
          />
          <ManualTripModal
            isOpen={isManualModalOpen}
            onClose={() => setIsManualModalOpen(false)}
            onCreate={handleManualCreate}
          />
          <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
          <OfflineSyncCenter />
        </motion.div>
      )}
    </>
  );
}

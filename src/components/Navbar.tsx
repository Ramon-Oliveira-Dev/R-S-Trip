import React, { useState, useEffect } from "react";
import {
  Bell,
  Menu,
  X,
  Settings,
  LogOut,
  Map,
  Home,
  Sparkles,
  Navigation,
  Wifi,
  WifiOff,
  QrCode,
} from "lucide-react";
import { Logo } from "./Logo";
import { motion, AnimatePresence } from "motion/react";
import { offlineSync } from "../services/offlineSync";
import { PWARapidAccessModal } from "./PWARapidAccessModal";

interface NavbarProps {
  coupleData?: any;
  setActiveTab?: (
    tab:
      | "home"
      | "my-trips"
      | "create"
      | "current-trip"
      | "settings"
      | "alerts",
  ) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ coupleData, setActiveTab }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isPwaOpen, setIsPwaOpen] = useState(false);
  const [syncStatus, setSyncStatus] = useState({
    isOnline: offlineSync.isOnline(),
    isSimulated: offlineSync.isSimulatedOffline(),
    queueSize: offlineSync.getQueue().length,
  });

  useEffect(() => {
    const handleUpdate = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      setSyncStatus({
        isOnline: detail.isOnline,
        isSimulated: detail.isSimulated,
        queueSize: detail.queueSize ?? offlineSync.getQueue().length,
      });
    };
    window.addEventListener("rs-offline-sync-updated", handleUpdate);
    return () =>
      window.removeEventListener("rs-offline-sync-updated", handleUpdate);
  }, []);

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-40 bg-slate-950/40 backdrop-blur-xl border-b border-white/5 flex items-center justify-between px-6 py-4">
        <div className="relative z-10 flex items-center">
          <Logo iconSize={24} />
        </div>

        <div className="relative z-10 flex items-center gap-4">
          {/* Offline/Sync status button on the left of notification bell */}
          <button
            type="button"
            onClick={() =>
              window.dispatchEvent(new CustomEvent("rs-open-sync-center"))
            }
            className={`relative px-3 py-1.5 rounded-full border backdrop-blur-md transition-all duration-300 flex items-center gap-2 active:scale-95 cursor-pointer text-[11px] ${
              syncStatus.isOnline
                ? "bg-emerald-950/40 border-emerald-500/30 hover:border-emerald-500 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.1)]"
                : "bg-amber-950/40 border-amber-500/30 hover:border-amber-500 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.1)]"
            }`}
          >
            <span className="relative flex h-2 w-2">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${syncStatus.isOnline ? "bg-emerald-400" : "bg-amber-400"}`}
              ></span>
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${syncStatus.isOnline ? "bg-emerald-500" : "bg-amber-500"}`}
              ></span>
            </span>

            {syncStatus.isOnline ? (
              <span className="flex items-center gap-1">
                <Wifi className="w-3.5 h-3.5" />
                <span className="text-[10px] font-bold tracking-wide uppercase font-mono hidden sm:inline">
                  Online
                </span>
              </span>
            ) : (
              <span className="flex items-center gap-1 animate-pulse">
                <WifiOff className="w-3.5 h-3.5" />
                <span className="text-[10px] font-bold tracking-wide uppercase font-mono">
                  Offline
                </span>
                {syncStatus.queueSize > 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 text-[9px] font-bold">
                    {syncStatus.queueSize}
                  </span>
                )}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              if (setActiveTab) setActiveTab("alerts");
            }}
            className="relative p-2 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
          >
            <Bell className="w-5 h-5 text-pink-400" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-pink-500 rounded-full shadow-[0_0_6px_rgba(236,72,153,1)]"></span>
          </button>

          <button
            className="p-2 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? (
              <X className="w-6 h-6 text-pink-400" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>
      </nav>

      {/* Slide-out Sidebar Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed top-0 right-0 h-full w-72 bg-slate-900/95 backdrop-blur-3xl border-l border-white/10 shadow-2xl z-50 flex flex-col"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-pink-500/5 via-transparent to-indigo-500/5 pointer-events-none"></div>

            <div className="p-6 border-b border-white/5 flex items-center justify-between relative z-10 mt-safe">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-3.5">
                  <img
                    src={
                      coupleData?.users?.[0]?.avatar_url ||
                      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80"
                    }
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded-full border-2 border-slate-900 object-cover shadow-[0_0_10px_rgba(236,72,153,0.3)] bg-slate-800"
                    alt="Ramon"
                  />
                  <img
                    src={
                      coupleData?.users?.[1]?.avatar_url ||
                      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&h=150&q=80"
                    }
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded-full border-2 border-slate-900 object-cover shadow-[0_0_10px_rgba(168,85,247,0.3)] bg-slate-800"
                    alt="Sarah"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="text-base font-bold font-serif italic text-transparent bg-clip-text bg-gradient-to-r from-pink-200 to-purple-300 leading-tight">
                    {coupleData?.users?.[0]?.name?.charAt(0) || "R"} &{" "}
                    {coupleData?.users?.[1]?.name?.charAt(0) || "S"}
                  </span>
                  <span className="text-[9px] text-pink-400 font-bold uppercase tracking-wider font-mono">
                    Casal Conectado
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsMenuOpen(false)}
                className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 flex flex-col gap-2 relative z-10 overflow-y-auto">
              <button
                onClick={() => {
                  if (setActiveTab) setActiveTab("home");
                  setIsMenuOpen(false);
                }}
                className="w-full text-left px-4 py-3 text-sm text-slate-300 hover:text-white hover:bg-pink-500/10 rounded-2xl transition-all flex items-center gap-4 group"
              >
                <div className="p-2 rounded-xl bg-pink-500/10 group-hover:bg-pink-500/20 transition-colors">
                  <Home className="w-5 h-5 text-pink-400" />
                </div>
                Início (Home)
              </button>

              <button
                onClick={() => {
                  if (setActiveTab) setActiveTab("my-trips");
                  setIsMenuOpen(false);
                }}
                className="w-full text-left px-4 py-3 text-sm text-slate-300 hover:text-white hover:bg-pink-500/10 rounded-2xl transition-all flex items-center gap-4 group"
              >
                <div className="p-2 rounded-xl bg-pink-500/10 group-hover:bg-pink-500/20 transition-colors">
                  <Map className="w-5 h-5 text-pink-400" />
                </div>
                Minhas Viagens
              </button>

              <button
                onClick={() => {
                  if (setActiveTab) setActiveTab("create");
                  setIsMenuOpen(false);
                }}
                className="w-full text-left px-4 py-3 text-sm text-slate-300 hover:text-white hover:bg-pink-500/10 rounded-2xl transition-all flex items-center gap-4 group"
              >
                <div className="p-2 rounded-xl bg-pink-500/10 group-hover:bg-pink-500/20 transition-colors">
                  <Sparkles className="w-5 h-5 text-pink-400" />
                </div>
                Criar Roteiro
              </button>

              <button
                onClick={() => {
                  if (setActiveTab) setActiveTab("current-trip");
                  setIsMenuOpen(false);
                }}
                className="w-full text-left px-4 py-3 text-sm text-slate-300 hover:text-white hover:bg-pink-500/10 rounded-2xl transition-all flex items-center gap-4 group"
              >
                <div className="p-2 rounded-xl bg-pink-500/10 group-hover:bg-pink-500/20 transition-colors">
                  <Navigation className="w-5 h-5 text-pink-400" />
                </div>
                Roteiro Atual
              </button>

              <div className="h-px w-full bg-white/5 my-4"></div>

              <button
                onClick={() => {
                  if (setActiveTab) setActiveTab("alerts");
                  setIsMenuOpen(false);
                }}
                className="w-full text-left px-4 py-3 text-sm text-slate-300 hover:text-white hover:bg-pink-500/10 rounded-2xl transition-all flex items-center gap-4 group"
              >
                <div className="p-2 rounded-xl bg-pink-500/10 group-hover:bg-pink-500/20 transition-colors">
                  <Bell className="w-5 h-5 text-pink-400" />
                </div>
                Notificações IA
              </button>

              <div className="h-px w-full bg-white/5 my-4"></div>

              <button
                onClick={() => {
                  if (setActiveTab) setActiveTab("settings");
                  setIsMenuOpen(false);
                }}
                className="w-full text-left px-4 py-3 text-sm text-slate-300 hover:text-white hover:bg-white/5 rounded-2xl transition-all flex items-center gap-4 group"
              >
                <div className="p-2 rounded-xl bg-slate-500/10 group-hover:bg-slate-500/20 transition-colors">
                  <Settings className="w-5 h-5 text-slate-400" />
                </div>
                Configurações
              </button>

              <button
                onClick={() => {
                  setIsPwaOpen(true);
                  setIsMenuOpen(false);
                }}
                className="w-full text-left px-4 py-3 text-sm text-slate-200 hover:text-white hover:bg-pink-500/10 rounded-2xl transition-all flex items-center gap-4 group border border-pink-500/15 bg-pink-500/5"
              >
                <div className="p-2 rounded-xl bg-pink-500/15 group-hover:bg-pink-500/25 transition-colors">
                  <QrCode className="w-5 h-5 text-pink-400" />
                </div>
                Compartilhar & PWA
              </button>

              {/* Simulated Offline Toggle */}
              <div className="px-4 py-3 bg-white/5 rounded-2xl border border-white/5 space-y-1.5 mt-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300 flex items-center gap-2">
                    {syncStatus.isSimulated ? (
                      <WifiOff className="w-4 h-4 text-amber-500" />
                    ) : (
                      <Wifi className="w-4 h-4 text-emerald-500" />
                    )}
                    Modo Off-line
                  </span>
                  <button
                    onClick={() => {
                      offlineSync.setSimulatedOffline(!syncStatus.isSimulated);
                    }}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors duration-200 focus:outline-none cursor-pointer ${
                      syncStatus.isSimulated
                        ? "bg-amber-500 animate-pulse"
                        : "bg-slate-700"
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform duration-200 ${
                        syncStatus.isSimulated
                          ? "translate-x-5"
                          : "translate-x-0.5"
                      }`}
                    />
                  </button>
                </div>
                <p className="text-[10px] text-slate-400 leading-relaxed font-light">
                  {syncStatus.isSimulated
                    ? "Modo avião ativo (Offline)"
                    : "Conectado à nuvem"}
                </p>
              </div>

              <button
                onClick={() => {
                  alert("Você já está deslogado do modo demonstração livre.");
                  setIsMenuOpen(false);
                }}
                className="w-full text-left px-4 py-3 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-2xl transition-all flex items-center gap-4 group mt-auto"
              >
                <div className="p-2 rounded-xl bg-red-500/10 group-hover:bg-red-500/20 transition-colors">
                  <LogOut className="w-5 h-5" />
                </div>
                Sair
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMenuOpen(false)}
            className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* PWA & Share Rapid Access Modal */}
      <PWARapidAccessModal
        isOpen={isPwaOpen}
        onClose={() => setIsPwaOpen(false)}
      />
    </>
  );
};

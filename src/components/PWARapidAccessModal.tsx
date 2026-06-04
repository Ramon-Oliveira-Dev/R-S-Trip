import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  QrCode,
  Share2,
  RefreshCw,
  X,
  Check,
  Smartphone,
  Sparkles,
  Download,
  Info,
} from "lucide-react";

interface PWARapidAccessModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PWARapidAccessModal: React.FC<PWARapidAccessModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateStatus, setUpdateStatus] = useState("");
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isIOS, setIsIOS] = useState(false);

  // Detect iOS to show specific instructions
  useEffect(() => {
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIosDevice);

    const handleBeforeInstallPrompt = (e: Event) => {
      // Prevent Chrome 67 and earlier from automatically showing the prompt
      e.preventDefault();
      // Stash the event so it can be triggered later.
      setDeferredPrompt(e);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    return () =>
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
  }, []);

  const getAppUrl = () => {
    return window.location.origin;
  };

  const handleShare = async () => {
    const shareData = {
      title: "R&S Trip",
      text: "Acompanhe nosso roteiro e memórias perfeitas de viagem!",
      url: getAppUrl(),
    };

    if (
      navigator.share &&
      navigator.canShare &&
      navigator.canShare(shareData)
    ) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        console.log("Web Share failed or cancelled:", err);
      }
    }

    // Fallback block - Copy to Clipboard
    try {
      await navigator.clipboard.writeText(getAppUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch (err) {
      console.error("Could not copy link to clipboard:", err);
    }
  };

  const handleInstallApp = async () => {
    if (!deferredPrompt) {
      alert(
        "A instalação direta não é suportada pelo navegador atual ou o app já está instalado.\n\nSe estiver no Safari (iOS), clique no botão 'Compartilhar' 📤 e em seguida 'Adicionar à Tela de Início' ➕.",
      );
      return;
    }
    // Show the prompt
    deferredPrompt.prompt();
    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User response to install prompt: ${outcome}`);
    // We've used the prompt, and can't use it again
    setDeferredPrompt(null);
  };

  const handleClearCacheAndCheckUpdates = async () => {
    setIsUpdating(true);
    setUpdateStatus("Limpando dados temporários de cache...");

    try {
      // 1. Clear Service Worker caches
      if ("caches" in window) {
        const keys = await caches.keys();
        for (const key of keys) {
          await caches.delete(key);
        }
      }

      // 2. Unregister any service workers to fetch freshest code
      if ("serviceWorker" in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        for (const registration of registrations) {
          await registration.unregister();
        }
      }

      setUpdateStatus("Dados limpos com sucesso!");
      await new Promise((resolve) => setTimeout(resolve, 800));

      setUpdateStatus("Forçando recarregamento completo...");
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Reload page and ignore cached assets
      window.location.reload();
    } catch (e) {
      console.error("Error updating app cache:", e);
      setIsUpdating(false);
    }
  };

  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&color=0-0-0&bgcolor=255-255-255&margin=15&data=${encodeURIComponent(getAppUrl())}`;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop screen */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.65 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 30 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className="fixed inset-x-4 bottom-8 sm:bottom-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:max-w-md bg-slate-950/95 border border-pink-500/20 shadow-[0_0_50px_rgba(236,72,153,0.15)] rounded-3xl p-6 z-50 overflow-hidden"
          >
            {/* Background glowing textures */}
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-pink-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-white/5 relative z-10 mb-6">
              <span className="text-sm font-bold text-pink-300 uppercase tracking-widest flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-pink-500/10">
                  <QrCode className="w-4 h-4 text-pink-400" />
                </div>
                Acesso Rápido & PWA
              </span>
              <button
                onClick={onClose}
                className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Body */}
            <div className="relative z-10 flex flex-col items-center gap-6">
              {/* QR Code Container styled with pink glowing ring and modern style */}
              <div className="w-full flex flex-col items-center p-5 rounded-2xl bg-white/5 border border-pink-500/10 shadow-inner">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/15 flex items-center justify-center">
                    <QrCode className="w-4 h-4 text-pink-300" />
                  </div>
                  <h4 className="text-[11px] font-extrabold text-slate-200 tracking-wider uppercase font-mono">
                    ACESSO RÁPIDO VIA QR CODE:
                  </h4>
                </div>

                {/* QR block matching attached screenshot */}
                <div className="p-3 bg-white/95 rounded-2xl shadow-[0_10px_35px_rgba(236,72,153,0.15)] mb-4 hover:scale-105 transition-transform duration-300">
                  <img
                    src={qrCodeUrl}
                    alt="R&S Trip QR Code"
                    className="w-44 h-44 object-contain rounded-xl select-none pointer-events-none"
                  />
                </div>

                <p className="text-[10px] text-slate-400 font-medium tracking-wide leading-relaxed text-center max-w-xs uppercase font-sans">
                  Escanear com a câmera para abrir ou instalar diretamente no
                  celular
                </p>
              </div>

              {/* Install PWA Prompt if compatible and not running in standalone */}
              {deferredPrompt && (
                <button
                  type="button"
                  onClick={handleInstallApp}
                  className="w-full py-3.5 px-4 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white rounded-2xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2.5 transition-all shadow-[0_0_20px_rgba(236,72,153,0.35)] active:scale-98 cursor-pointer"
                >
                  <Download className="w-4 h-4 animate-bounce" />
                  Instalar R&S Trip no Celular
                </button>
              )}

              {/* iOS specific notice */}
              {isIOS && !(window.navigator as any).standalone && (
                <div className="w-full p-3.5 bg-indigo-950/20 border border-indigo-500/10 rounded-2xl flex items-start gap-2.5 text-left">
                  <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="text-[11px] font-bold text-indigo-300">
                      Dica de Instalação para iPhone / iOS
                    </p>
                    <p className="text-[10px] text-slate-400 leading-relaxed font-light">
                      Clique no ícone de compartilhamento do Safari{" "}
                      <span className="font-semibold text-white">
                        Compartilhar 📤
                      </span>{" "}
                      e selecione{" "}
                      <span className="font-semibold text-white">
                        "Adicionar à Tela de Início" ➕
                      </span>{" "}
                      para usar como aplicativo nativo.
                    </p>
                  </div>
                </div>
              )}

              <div className="w-full p-3 bg-white/5 border border-white/10 rounded-xl text-center text-[10px] text-slate-400 font-sans mt-2">
                <strong>Importante sobre o Link e QR Code:</strong> Para que este link funcione para outras pessoas sem apresentar o <strong>Erro 403 (Permissão Negada)</strong>, você tem duas opções fora deste ambiente de desenvolvimento:
                <br/>1) Exportar o código e publicar em um host gratuito (ex: Vercel, Firebase Hosting, Netlify).
                <br/>2) Ou para testes provisórios, usar o botão <strong>"Share"</strong> (Compartilhar) no canto superior direito do Google AI Studio.
              </div>

              {/* Functional Actions Column */}
              <div className="w-full space-y-3">
                {/* Button 1: Share link */}
                <button
                  type="button"
                  onClick={handleShare}
                  disabled={isUpdating}
                  className="w-full py-3 px-4 bg-slate-900/65 hover:bg-slate-900 border border-white/10 hover:border-pink-500/40 text-slate-200 hover:text-white rounded-2xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-98 cursor-pointer group"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-400">Link Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4 text-pink-400 group-hover:scale-110 transition-transform" />
                      Compartilhar Link do App
                    </>
                  )}
                </button>

                {/* Button 2: Refresh Cache */}
                <button
                  type="button"
                  onClick={handleClearCacheAndCheckUpdates}
                  disabled={isUpdating}
                  className="w-full py-3 px-4 bg-slate-900/65 hover:bg-slate-900 border border-white/10 hover:border-pink-500/40 text-slate-200 hover:text-white rounded-2xl font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-98 cursor-pointer group"
                >
                  <RefreshCw
                    className={`w-4 h-4 text-pink-400 ${isUpdating ? "animate-spin" : "group-hover:rotate-45 transition-transform"}`}
                  />
                  {isUpdating
                    ? "Pronto!"
                    : "Verificar Atualização / Limpar Cache"}
                </button>
              </div>

              {/* Dynamic updating alert box */}
              {isUpdating && (
                <div className="w-full p-3 bg-pink-950/20 border border-pink-500/20 rounded-xl text-center">
                  <p className="text-[10px] font-mono text-pink-300 font-bold animate-pulse">
                    {updateStatus}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Music, Play, Pause, Disc, Sparkles, ChevronRight, MessageSquareLock, 
  Clock, Lock, Unlock, Check, Volume2, Save, Send, Heart, Eye, User, LockKeyhole
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { offlineSync } from '../services/offlineSync';
import { updateTripSensory } from '../services/trips';

interface TripSensoryDetailsProps {
  tripId: string;
  endDate: string;
  partner1Name?: string;
  partner2Name?: string;
}

const PRESET_SONGS = [
  { title: "Perfect", artist: "Ed Sheeran", spotifyId: "0tgVp0M6mgrZ679FTTM26t" },
  { title: "La Vie En Rose", artist: "Édith Piaf", spotifyId: "4SgS2TAt0gXn6T6a36NlXQ" },
  { title: "Fly Me to the Moon", artist: "Frank Sinatra", spotifyId: "79m8R61C2k5pL9A9eUpD4Y" },
  { title: "Love On Top", artist: "Beyoncé", spotifyId: "1z6JjZ6D7B4MhZ9cZ7Wb9M" },
  { title: "All of Me", artist: "John Legend", spotifyId: "3U41ZOSgHu8693nhbyv6f3" },
  { title: "Amor I Love You", artist: "Marisa Monte", spotifyId: "5j93NqS7rKjG6Vp76NlXaW" }
];

export function TripSensoryDetails({ tripId, endDate, partner1Name = "Ramón", partner2Name = "Sarah" }: TripSensoryDetailsProps) {
  // --- SPOTIFY THEME SONG STATE ---
  const [song, setSong] = useState<{ title: string; artist: string; spotifyId?: string } | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isEditingSong, setIsEditingSong] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customArtist, setCustomArtist] = useState('');
  const [eqBars, setEqBars] = useState<number[]>([]);

  // --- TIME CAPSULE STATE ---
  const [partner1Note, setPartner1Note] = useState('');
  const [partner2Note, setPartner2Note] = useState('');
  const [notesSubmitted, setNotesSubmitted] = useState({ partner1: false, partner2: false });
  const [developerBypass, setDeveloperBypass] = useState(false); // Simulate 1 year later
  const [writingNoteUser, setWritingNoteUser] = useState<'partner1' | 'partner2' | null>(null);
  const [tempNoteText, setTempNoteText] = useState('');

  // 1. Calculate time capsule countdown (1 year from end date)
  const tripEndDate = new Date(endDate);
  const unlockDate = new Date(tripEndDate.getTime() + 1000 * 60 * 60 * 24 * 365);
  const now = new Date('2026-06-02T21:20:20Z'); // Consistent current time
  const msRemaining = unlockDate.getTime() - now.getTime();
  const daysRemaining = Math.max(0, Math.ceil(msRemaining / (1000 * 60 * 60 * 24)));
  const isCapsuleUnlocked = daysRemaining <= 0 || developerBypass;

  // 2. Load cached details + Supabase database sync
  useEffect(() => {
    // Theme song local load
    const cachedSong = localStorage.getItem(`rs_theme_song_${tripId}`);
    if (cachedSong) {
      setSong(JSON.parse(cachedSong));
    } else {
      setSong(null);
    }

    // Time capsule notes local load
    const cachedNotes = localStorage.getItem(`rs_time_capsule_${tripId}`);
    if (cachedNotes) {
      const parsed = JSON.parse(cachedNotes);
      setPartner1Note(parsed.partner1 || '');
      setPartner2Note(parsed.partner2 || '');
      setNotesSubmitted({
        partner1: !!parsed.partner1,
        partner2: !!parsed.partner2
      });
    } else {
      setPartner1Note('');
      setPartner2Note('');
      setNotesSubmitted({ partner1: false, partner2: false });
    }

    // Real-time Supabase Fetch Core
    async function syncSensoryFromDatabase() {
      if (!offlineSync.isOnline()) return;
      try {
        const { data, error } = await supabase
          .from('trips')
          .select('theme_song_title, theme_song_artist, theme_song_spotify_id, time_capsule_partner1_note, time_capsule_partner2_note')
          .eq('id', tripId)
          .maybeSingle();

        if (data && !error) {
          if (data.theme_song_title) {
            const fetchedSong = {
              title: data.theme_song_title,
              artist: data.theme_song_artist || '',
              spotifyId: data.theme_song_spotify_id || ''
            };
            setSong(fetchedSong);
            localStorage.setItem(`rs_theme_song_${tripId}`, JSON.stringify(fetchedSong));
          }
          if (data.time_capsule_partner1_note || data.time_capsule_partner2_note) {
            const fetchedNotes = {
              partner1: data.time_capsule_partner1_note || '',
              partner2: data.time_capsule_partner2_note || ''
            };
            setPartner1Note(fetchedNotes.partner1);
            setPartner2Note(fetchedNotes.partner2);
            setNotesSubmitted({
              partner1: !!fetchedNotes.partner1,
              partner2: !!fetchedNotes.partner2
            });
            localStorage.setItem(`rs_time_capsule_${tripId}`, JSON.stringify(fetchedNotes));
          }
        }
      } catch (err) {
        console.warn("Failed fetching sensory columns from Supabase:", err);
      }
    }

    syncSensoryFromDatabase();
  }, [tripId]);

  // 3. Audio Equalizer effect mockup
  useEffect(() => {
    let interval: any;
    if (isPlaying) {
      interval = setInterval(() => {
        // Generate random active dancing heights for our EQ lines
        const bars = Array.from({ length: 15 }, () => Math.floor(Math.random() * 25) + 4);
        setEqBars(bars);
      }, 120);
    } else {
      setEqBars(Array.from({ length: 15 }, () => 4));
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  // 4. Save Song Helper
  const handleSaveSong = async (selectedSong: { title: string; artist: string; spotifyId?: string }) => {
    setSong(selectedSong);
    localStorage.setItem(`rs_theme_song_${tripId}`, JSON.stringify(selectedSong));
    setIsEditingSong(false);

    try {
      await updateTripSensory(tripId, {
        theme_song_title: selectedSong.title,
        theme_song_artist: selectedSong.artist,
        theme_song_spotify_id: selectedSong.spotifyId || null
      });
    } catch (err) {
      console.error("Error updating theme song via service:", err);
    }
  };

  const handleSaveCustomSong = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle) return;
    const cleanSong = { title: customTitle, artist: customArtist || 'Artista Não Informado' };
    handleSaveSong(cleanSong);
  };

  // 5. Time Capsule Helpers
  const handleOpenWritingModal = (user: 'partner1' | 'partner2') => {
    setWritingNoteUser(user);
    setTempNoteText(user === 'partner1' ? partner1Note : partner2Note);
  };

  const handleSaveNote = async () => {
    if (!writingNoteUser) return;
    
    const updatedNotes = {
      partner1: writingNoteUser === 'partner1' ? tempNoteText : partner1Note,
      partner2: writingNoteUser === 'partner2' ? tempNoteText : partner2Note
    };

    if (writingNoteUser === 'partner1') {
      setPartner1Note(tempNoteText);
      setNotesSubmitted(prev => ({ ...prev, partner1: !!tempNoteText }));
    } else {
      setPartner2Note(tempNoteText);
      setNotesSubmitted(prev => ({ ...prev, partner2: !!tempNoteText }));
    }

    localStorage.setItem(`rs_time_capsule_${tripId}`, JSON.stringify(updatedNotes));
    setWritingNoteUser(null);

    try {
      await updateTripSensory(tripId, {
        time_capsule_partner1_note: updatedNotes.partner1,
        time_capsule_partner2_note: updatedNotes.partner2
      });
    } catch (err) {
      console.error("Error saving time capsule notes via service:", err);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 w-full mb-10 shrink-0">
      
      {/* 1. SECTION: SPOTIFY THEME SONG PLAYER WIDGET */}
      <div className="md:col-span-5 glass-panel p-5 sm:p-6 rounded-3xl border border-white/10 flex flex-col justify-between relative bg-slate-950/40 overflow-hidden shadow-2xl">
        
        {/* Subtle backdrop light */}
        <div className="absolute -top-10 -right-10 w-24 h-24 bg-pink-500/10 rounded-full filter blur-xl" />

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold font-serif text-white flex items-center gap-2">
              <Music className="w-4 h-4 text-pink-400" /> Trilha Sonora Tema
            </h3>
            <button 
              onClick={() => setIsEditingSong(!isEditingSong)}
              className="text-[10px] text-pink-300 font-bold border border-pink-500/20 hover:bg-pink-500/10 px-2 py-1 rounded-lg transition-all cursor-pointer"
            >
              {song ? 'Mudar Música' : 'Vincular Música'}
            </button>
          </div>

          <AnimatePresence mode="wait">
            {isEditingSong ? (
              <motion.div 
                key="edit-song"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                {/* Presets suggestions list */}
                <div className="space-y-2">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block font-mono">Recomenados para Casais</span>
                  <div className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto scrollbar-none">
                    {PRESET_SONGS.map((preset, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSaveSong(preset)}
                        className="p-1 px-2.5 rounded-lg bg-white/5 border border-white/5 text-left text-[10px] text-slate-350 hover:bg-pink-500/10 hover:border-pink-500/25 transition-all truncate cursor-pointer flex flex-col gap-0.5"
                      >
                        <span className="text-white font-medium truncate w-full">{preset.title}</span>
                        <span className="text-slate-400 text-[8px] truncate">{preset.artist}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="text-center text-[9px] text-slate-500 uppercase tracking-widest font-mono">ou</div>

                {/* Custom inputs */}
                <form onSubmit={handleSaveCustomSong} className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-2">
                    <input 
                      type="text" 
                      placeholder="Música" 
                      value={customTitle} 
                      onChange={(e) => setCustomTitle(e.target.value)}
                      className="bg-white/5 border border-white/10 rounded-lg p-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-pink-550/30"
                    />
                    <input 
                      type="text" 
                      placeholder="Artista" 
                      value={customArtist} 
                      onChange={(e) => setCustomArtist(e.target.value)}
                      className="bg-white/5 border border-white/10 rounded-lg p-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-pink-550/30"
                    />
                  </div>
                  <div className="flex justify-end gap-2 text-[10px]">
                    <button 
                      type="button" 
                      onClick={() => setIsEditingSong(false)}
                      className="text-slate-400 hover:text-white px-2.5 py-1"
                    >
                      Cancelar
                    </button>
                    <button 
                      type="submit" 
                      className="bg-pink-600 text-white font-semibold px-3 py-1 rounded-md cursor-pointer hover:bg-pink-500 transition-colors"
                    >
                      Salvar
                    </button>
                  </div>
                </form>
              </motion.div>
            ) : song ? (
              /* ACTIVE SONIC VINYL CONTROLLER WIDGET PANEL */
              <motion.div 
                key="active-song"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-4 py-1.5"
              >
                {/* 1. Rotating Vinyl Disk */}
                <div className="relative shrink-0 flex items-center justify-center">
                  <motion.div 
                    animate={isPlaying ? { rotate: 360 } : { rotate: 0 }}
                    transition={isPlaying ? { repeat: Infinity, duration: 8, ease: "linear" } : { duration: 0.5 }}
                    className="w-16 h-16 rounded-full bg-slate-950 border-3 border-slate-900 shadow-xl flex items-center justify-center relative ring-2 ring-white/5"
                  >
                    {/* Vinyl grooves styling */}
                    <div className="absolute inset-1 rounded-full border border-dashed border-white/10 opacity-30" />
                    <div className="absolute inset-3 rounded-full border border-white/10 opacity-20" />
                    <div className="absolute inset-5 rounded-full border border-white/10 opacity-10" />
                    
                    {/* Theme Disc Label Center */}
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-pink-500 to-indigo-600 flex items-center justify-center relative">
                      <Disc className="w-3.5 h-3.5 text-white/90 animate-spin-slow" />
                      {/* Spindle hole */}
                      <div className="w-1.5 h-1.5 rounded-full bg-slate-950 absolute" />
                    </div>
                  </motion.div>

                  {/* Curving Tonearm Needle overlay */}
                  <div className="absolute top-0 right-0 w-4 h-8 bg-slate-400/20 origin-top rotate-12 backdrop-blur-sm pointer-events-none rounded-ful" />
                </div>

                {/* 2. Song Info + EQ Visualizer */}
                <div className="flex-1 min-w-0 space-y-2">
                  <div>
                    <h4 className="text-sm font-semibold text-white truncate">{song.title}</h4>
                    <p className="text-[10px] text-slate-400 truncate">{song.artist}</p>
                  </div>

                  {/* Equalizer Bars Render */}
                  <div className="flex items-end gap-0.5 h-7">
                    {eqBars.map((height, idx) => (
                      <motion.div
                        key={idx}
                        animate={{ height }}
                        className="w-[3px] bg-gradient-to-t from-pink-500 to-indigo-500 rounded-t"
                        style={{ height: `${height}px` }}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              /* EMPTY THEME SONG STATE */
              <div className="text-center py-6 border border-dashed border-white/5 rounded-2xl flex flex-col items-center justify-center space-y-2">
                <Disc className="w-8 h-8 text-white/10 animate-spin-slow" />
                <div className="space-y-0.5">
                  <p className="text-xs text-slate-450 font-medium">Sem música conectada</p>
                  <p className="text-[9px] text-slate-500">Adicione a trilha sonora romântica especial deste roteiro.</p>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Play toggle trigger bar */}
        {song && (
          <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
            <span className="text-[9px] text-slate-500 font-mono tracking-widest flex items-center gap-1">
              <Volume2 className="w-3 h-3 text-pink-400" /> DIRECT STREAM PREVIEW
            </span>
            <button 
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-1 px-3 bg-pink-500/20 border border-pink-500/35 rounded-xl text-pink-300 text-[10px] font-bold flex items-center gap-1.5 hover:bg-pink-500/30 transition-all cursor-pointer active:scale-95"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5 fill-pink-300" /> Pausar Recordação
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-pink-300" /> Tocar Recordação
                </>
              )}
            </button>
          </div>
        )}

      </div>




      {/* 2. SECTION: TIME CAPSULE CARD WITH LOCKING & PREVIEW LIMIT */}
      <div className="md:col-span-7 glass-panel p-5 sm:p-6 rounded-3xl border border-white/10 relative bg-slate-950/40 overflow-hidden shadow-2xl flex flex-col justify-between">
        
        {/* Subtle background glow */}
        <div className="absolute -bottom-10 -left-10 w-24 h-24 bg-indigo-500/10 rounded-full filter blur-xl" />

        <div className="space-y-4">
          
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <h3 className="text-sm font-semibold font-serif text-white flex items-center gap-2">
                <MessageSquareLock className="w-4.5 h-4.5 text-indigo-400" /> Cápsula do Tempo Programada
              </h3>
              <p className="text-[9px] text-slate-400">Mensagens lacradas abertas apenas 1 ano pós-viagem</p>
            </div>

            {/* Countdown / Status badge */}
            <div className="text-right">
              {isCapsuleUnlocked ? (
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold text-[9px] font-mono tracking-wider">
                  🔓 DESBLOQUEADA
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-400 font-bold text-[9px] font-mono tracking-wider flex items-center gap-1">
                  <Clock className="w-3 h-3 animate-spin-slow" /> {daysRemaining} DIAS
                </span>
              )}
            </div>
          </div>

          <hr className="border-white/5 animate-pulse" />

          {/* Time Capsule Content */}
          <div className="grid grid-cols-2 gap-3.5">
            {/* Ramón's Letter Capsule */}
            <div className={`p-3.5 rounded-2xl border transition-all duration-300 flex flex-col justify-between h-28 relative ${
              notesSubmitted.partner1 
                ? 'bg-emerald-950/20 border-emerald-500/25 hover:border-emerald-500/40' 
                : 'bg-white/[0.02] border-white/5 hover:bg-white/5'
            }`}>
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-white flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-pink-300" /> {partner1Name}
                  </span>
                  {notesSubmitted.partner1 && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                </div>
                <p className="text-[9px] text-slate-405 leading-relaxed font-light">
                  {notesSubmitted.partner1 ? "Escreveu e lacrou a nota!" : "Ainda não deixou sua carta para Sarah."}
                </p>
              </div>

              {!notesSubmitted.partner1 ? (
                <button
                  onClick={() => handleOpenWritingModal('partner1')}
                  className="w-full py-1.5 bg-indigo-600/25 hover:bg-indigo-600/35 border border-indigo-500/30 rounded-xl text-indigo-300 text-[10px] font-semibold transition-colors mt-2 cursor-pointer"
                >
                  Escrever Nota
                </button>
              ) : (
                <button
                  onClick={() => handleOpenWritingModal('partner1')}
                  className="w-full py-1.5 bg-white/5 hover:bg-white/10 rounded-xl text-slate-300 text-[10px] font-medium transition-colors mt-2 cursor-pointer border border-white/5"
                >
                  Ver / Editar
                </button>
              )}
            </div>

            {/* Sarah's Letter Capsule */}
            <div className={`p-3.5 rounded-2xl border transition-all duration-300 flex flex-col justify-between h-28 relative ${
              notesSubmitted.partner2 
                ? 'bg-emerald-950/20 border-emerald-500/25 hover:border-emerald-500/40' 
                : 'bg-white/[0.02] border-white/5 hover:bg-white/5'
            }`}>
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-white flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-indigo-300" /> {partner2Name}
                  </span>
                  {notesSubmitted.partner2 && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                </div>
                <p className="text-[9px] text-slate-405 leading-relaxed font-light">
                  {notesSubmitted.partner2 ? "Escreveu e lacrou a nota!" : "Ainda não deixou sua carta para Ramón."}
                </p>
              </div>

              {!notesSubmitted.partner2 ? (
                <button
                  onClick={() => handleOpenWritingModal('partner2')}
                  className="w-full py-1.5 bg-indigo-600/25 hover:bg-indigo-600/35 border border-indigo-500/30 rounded-xl text-indigo-300 text-[10px] font-semibold transition-colors mt-2 cursor-pointer"
                >
                  Escrever Nota
                </button>
              ) : (
                <button
                  onClick={() => handleOpenWritingModal('partner2')}
                  className="w-full py-1.5 bg-white/5 hover:bg-white/10 rounded-xl text-slate-300 text-[10px] font-medium transition-colors mt-2 cursor-pointer border border-white/5"
                >
                  Ver / Editar
                </button>
              )}
            </div>
          </div>

          {/* Locked Content display screen if conditions met */}
          {notesSubmitted.partner1 && notesSubmitted.partner2 && (
            <div className="p-3.5 border border-indigo-500/15 bg-indigo-550/5 rounded-2.5xl space-y-2">
              <div className="flex items-center gap-2">
                {isCapsuleUnlocked ? (
                  <Unlock className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Lock className="w-4 h-4 text-indigo-300 animate-pulse" />
                )}
                <span className="text-[10px] font-bold text-white font-serif uppercase tracking-widest leading-none">
                  Cartas de Amor Reveladas
                </span>
              </div>
              
              <AnimatePresence mode="wait">
                {isCapsuleUnlocked ? (
                  <motion.div 
                    key="unlocked-text"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="space-y-3 pt-1 text-[10.5px]"
                  >
                    <div className="p-3 rounded-2xl bg-white/5 border border-white/5">
                      <span className="font-bold text-pink-300 block mb-1 font-mono">{partner1Name}:</span>
                      <p className="text-slate-200 font-serif italic font-light leading-relaxed">"{partner1Note}"</p>
                    </div>
                    <div className="p-3 rounded-2xl bg-white/5 border border-white/5">
                      <span className="font-bold text-indigo-300 block mb-1 font-mono">{partner2Name}:</span>
                      <p className="text-slate-200 font-serif italic font-light leading-relaxed">"{partner2Note}"</p>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="locked-text"
                    className="text-[9.5px] text-slate-400 leading-normal font-light"
                  >
                    As mensagens de Ramón & Sarah estão lacradas com criptografia afetiva. O portal de memórias irá quebrar o cadeado em <span className="text-pink-300 font-extrabold">{unlockDate.toLocaleDateString('pt-BR')}</span>.
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

        </div>

        {/* Developer Sandbox simulation control */}
        <div className="mt-4 pt-3.5 border-t border-white/5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-1 text-[8.5px] text-slate-500 font-mono tracking-wider uppercase">
            <LockKeyhole className="w-3 h-3 text-indigo-500/70" /> SAFE AFFECTION STORAGE
          </div>
          <button 
            onClick={() => setDeveloperBypass(!developerBypass)}
            className="p-1 px-2.5 bg-indigo-500/10 border border-indigo-500/25 rounded-lg text-indigo-300 text-[8.5px] font-extrabold hover:bg-indigo-500/20 hover:border-indigo-500/40 transition-all cursor-pointer"
          >
            {developerBypass ? "↩ Reestabelecer Cadeado" : "⏳ Simular 1 Ano Depois (Preview)"}
          </button>
        </div>

      </div>

      {/* 3. WRITING COMPILING POPUP MODAL (User edits custom note) */}
      <AnimatePresence>
        {writingNoteUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-slate-900 border border-white/10 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <h4 className="text-base font-serif text-white flex items-center gap-2">
                <Heart className="w-5 h-5 text-pink-500 fill-pink-500/40" /> Carta na Cápsula do Tempo
              </h4>
              <p className="text-xs text-slate-400 font-light leading-relaxed">
                <span className="font-semibold text-white">{writingNoteUser === 'partner1' ? partner1Name : partner2Name}</span>, escreva um relato curto sobre o que você mais amou ou sentiu nessa viagem. Lembre-se, sua alma gêmea só lerá isso daqui a 1 ano!
              </p>

              <textarea
                value={tempNoteText}
                onChange={(e) => setTempNoteText(e.target.value)}
                placeholder="Nesta viagem, o momento que mais fez meu coração bater forte foi quando..."
                rows={5}
                className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-pink-500/50 resize-none font-sans leading-normal"
              />

              <div className="flex justify-end gap-3 text-xs">
                <button 
                  onClick={() => setWritingNoteUser(null)}
                  className="px-4 py-2 hover:bg-white/5 rounded-xl transition-all text-slate-400 hover:text-white font-medium cursor-pointer"
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleSaveNote}
                  className="px-6 py-2 bg-gradient-to-r from-pink-500 to-indigo-600 rounded-xl hover:opacity-95 transition-all text-white font-bold cursor-pointer"
                >
                  Grave e Selar Carta 🔒
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Heart,
  Menu,
  Music,
  Pencil,
  RotateCcw,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { CustomAudioData } from '../types/gift';

interface NavbarProps {
  visible: boolean;
  isMuted: boolean;
  isMusicPlaying: boolean;
  onToggleMute: () => void;
  editMode: boolean;
  onToggleEditMode: () => void;
  onReplayOpening: () => void;
  customAudio: CustomAudioData | null;
  onUploadCustomAudio: (file: File) => void;
  onClearCustomAudio: () => void;
}

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Memories', href: '#memories' },
  { label: 'Videos', href: '#videos' },
  { label: 'Reasons', href: '#reasons' },
  { label: 'Love Letter', href: '#love-letter' },
  { label: 'Our Dreams', href: '#our-dreams' },
];

export function Navbar({
  visible,
  isMuted,
  isMusicPlaying,
  onToggleMute,
  editMode,
  onToggleEditMode,
  onReplayOpening,
  customAudio,
  onUploadCustomAudio,
  onClearCustomAudio,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [audioPopover, setAudioPopover] = useState(false);
  const audioInputRef = useRef<HTMLInputElement | null>(null);

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    if (href === '#home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <AnimatePresence>
        {visible && (
          <motion.header
            initial={{ y: -80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -80, opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-0 right-0 left-0 z-50 px-3 pt-3 sm:px-6"
          >
            <nav className="mx-auto flex max-w-6xl items-center justify-between rounded-full border border-white/15 bg-[#230815]/75 px-4 py-2.5 shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:px-6">
              {/* Brand */}
              <button
                type="button"
                onClick={() => handleNavClick('#home')}
                className="group flex items-center gap-2 text-left"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#f48fb1] to-[#e0a899] text-[#2a0715] shadow-md transition-transform group-hover:scale-110">
                  <Heart className="h-4 w-4 fill-current" />
                </span>
                <span className="font-serif-romantic hidden text-lg font-semibold tracking-wide text-[#fff8f2] sm:inline">
                  For My Love
                </span>
              </button>

              {/* Desktop links */}
              <div className="hidden items-center gap-1 lg:flex">
                {NAV_LINKS.map((link) => (
                  <button
                    key={link.href}
                    type="button"
                    onClick={() => handleNavClick(link.href)}
                    className="rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide text-[#fce4ec]/85 transition hover:bg-white/10 hover:text-white"
                  >
                    {link.label}
                  </button>
                ))}
              </div>

              {/* Controls */}
              <div className="flex items-center gap-2">
                {/* Replay Envelope */}
                <button
                  type="button"
                  onClick={onReplayOpening}
                  title="Replay Opening Surprise"
                  className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-[#fce4ec]/85 transition hover:bg-white/15 sm:inline-flex"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-[#e0a899]" />
                  <span className="hidden xl:inline">Replay</span>
                </button>

                {/* Edit / Customize Toggle */}
                <button
                  type="button"
                  onClick={onToggleEditMode}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                    editMode
                      ? 'border-[#f8bbd0] bg-[#f48fb1] text-[#290714] shadow-[0_0_20px_rgba(244,143,177,0.5)]'
                      : 'border-white/15 bg-white/5 text-[#fce4ec]/90 hover:bg-white/15'
                  }`}
                >
                  {editMode ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Done Editing</span>
                    </>
                  ) : (
                    <>
                      <Pencil className="h-3.5 w-3.5 text-[#f8bbd0]" />
                      <span className="hidden sm:inline">Customize</span>
                    </>
                  )}
                </button>

                {/* Music Pill */}
                <div className="relative">
                  <div className="flex items-center rounded-full border border-[#e0a899]/35 bg-gradient-to-r from-[#4a0e24]/80 to-[#2f0919]/80 p-0.5">
                    <button
                      type="button"
                      onClick={onToggleMute}
                      aria-label={isMuted || !isMusicPlaying ? 'Unmute romantic music' : 'Mute romantic music'}
                      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-[#fff8f2] transition hover:bg-white/10"
                    >
                      {isMuted || !isMusicPlaying ? (
                        <>
                          <VolumeX className="h-3.5 w-3.5 text-[#e0a899]" />
                          <span className="hidden md:inline">Music Off</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-3.5 w-3.5 text-[#f8bbd0]" />
                          <span className="hidden md:inline">Playing</span>
                          <span className="flex items-end gap-0.5 h-3" aria-hidden="true">
                            <span className="w-0.5 bg-[#f8bbd0] animate-[pulse_0.8s_ease-in-out_infinite] h-2" />
                            <span className="w-0.5 bg-[#e0a899] animate-[pulse_1.1s_ease-in-out_infinite] h-3" />
                            <span className="w-0.5 bg-[#f8bbd0] animate-[pulse_0.9s_ease-in-out_infinite] h-1.5" />
                          </span>
                        </>
                      )}
                    </button>
                    {editMode && (
                      <button
                        type="button"
                        onClick={() => setAudioPopover((prev) => !prev)}
                        title="Change background music"
                        className="mr-0.5 flex h-6 w-6 items-center justify-center rounded-full text-[#e0a899] hover:bg-white/15"
                      >
                        <Music className="h-3 w-3" />
                      </button>
                    )}
                  </div>

                  {audioPopover && editMode && (
                    <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-white/15 bg-[#260916]/95 p-4 shadow-2xl backdrop-blur-xl">
                      <p className="text-xs font-semibold text-[#f8bbd0]">Background Song</p>
                      <p className="mt-1 text-[11px] text-white/70">
                        {customAudio
                          ? `Custom track: ${customAudio.name}`
                          : 'Using gentle built-in romantic piano.'}
                      </p>
                      <input
                        ref={audioInputRef}
                        type="file"
                        accept="audio/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            onUploadCustomAudio(f);
                            setAudioPopover(false);
                          }
                          e.target.value = '';
                        }}
                      />
                      <div className="mt-3 flex flex-col gap-2">
                        <button
                          type="button"
                          onClick={() => audioInputRef.current?.click()}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f48fb1] to-[#e0a899] px-3 py-1.5 text-xs font-semibold text-[#290714]"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          Upload Our Song
                        </button>
                        {customAudio && (
                          <button
                            type="button"
                            onClick={() => {
                              onClearCustomAudio();
                              setAudioPopover(false);
                            }}
                            className="rounded-xl border border-white/15 px-3 py-1.5 text-xs text-white/80 hover:bg-white/10"
                          >
                            Use Built-in Piano
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Mobile menu button */}
                <button
                  type="button"
                  onClick={() => setMobileOpen((prev) => !prev)}
                  aria-label="Toggle navigation menu"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white lg:hidden"
                >
                  {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                </button>
              </div>
            </nav>

            {/* Mobile Drawer */}
            <AnimatePresence>
              {mobileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  className="mx-auto mt-2 max-w-md rounded-3xl border border-white/15 bg-[#240714]/95 p-4 shadow-2xl backdrop-blur-xl lg:hidden"
                >
                  <div className="grid grid-cols-2 gap-2">
                    {NAV_LINKS.map((link) => (
                      <button
                        key={link.href}
                        type="button"
                        onClick={() => handleNavClick(link.href)}
                        className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm font-medium text-[#fff8f2] transition hover:bg-white/15"
                      >
                        {link.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onReplayOpening();
                    }}
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl border border-[#e0a899]/30 bg-white/5 py-2 text-xs text-[#e0a899]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Replay Opening Envelope
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.header>
        )}
      </AnimatePresence>

      {/* Floating subtle music button during Opening Screen before navbar reveals */}
      {!visible && (
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted || !isMusicPlaying ? 'Play romantic music' : 'Mute romantic music'}
          className="fixed top-4 right-4 z-50 inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#280917]/75 px-3.5 py-2 text-xs font-medium text-[#fff8f2] shadow-lg backdrop-blur-md transition hover:border-[#f8bbd0]/50 hover:bg-[#3a0d22]/85"
        >
          {isMuted || !isMusicPlaying ? (
            <>
              <VolumeX className="h-3.5 w-3.5 text-[#e0a899]" />
              <span>Music Off</span>
            </>
          ) : (
            <>
              <Volume2 className="h-3.5 w-3.5 text-[#f8bbd0]" />
              <span>Music On</span>
            </>
          )}
        </button>
      )}
    </>
  );
}

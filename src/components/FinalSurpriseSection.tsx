import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Sparkles, X } from 'lucide-react';
import type { GiftTexts } from '../types/gift';
import { EditableText } from './EditableText';

interface FinalSurpriseSectionProps {
  texts: GiftTexts;
  editMode: boolean;
  onUpdateText: <K extends keyof GiftTexts>(key: K, value: GiftTexts[K]) => void;
  onTriggerBurst: () => void;
}

const HUG_HEARTS = Array.from({ length: 38 }, (_, i) => ({
  id: i,
  left: `${(i * 17) % 94 + 3}%`,
  size: 16 + (i % 5) * 8,
  duration: 2.8 + (i % 4) * 0.65,
  delay: (i % 8) * 0.14,
  drift: ((i % 2 === 0 ? 1 : -1) * (20 + (i % 4) * 15)),
}));

export function FinalSurpriseSection({
  texts,
  editMode,
  onUpdateText,
  onTriggerBurst,
}: FinalSurpriseSectionProps) {
  const [hugOpen, setHugOpen] = useState(false);

  const openHug = () => {
    setHugOpen(true);
    onTriggerBurst();
  };

  return (
    <section
      id="final-surprise"
      className="relative overflow-hidden bg-[radial-gradient(circle_at_50%_42%,rgba(216,76,122,0.24),transparent_55%),linear-gradient(180deg,#1a040e_0%,#0f0208_100%)] px-5 py-28 text-center sm:px-8"
    >
      <div className="relative z-30 mx-auto max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.85 }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#f8bbd0]/30 bg-white/5 px-4 py-1 text-xs tracking-[0.25em] text-[#f8bbd0] uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            Forever & Always
          </span>

          <h2 className="font-serif-romantic text-rose-gold-gradient mt-5 text-4xl font-semibold sm:text-6xl">
            <EditableText
              value={texts.finalHeading}
              onSave={(val) => onUpdateText('finalHeading', val)}
              editMode={editMode}
              as="span"
            />
          </h2>

          <div className="mt-8 rounded-3xl border border-[#e0a899]/25 bg-white/5 p-7 backdrop-blur-xl sm:p-10">
            <EditableText
              value={texts.finalBody}
              onSave={(val) => onUpdateText('finalBody', val)}
              editMode={editMode}
              multiline
              className="font-serif-romantic whitespace-pre-line text-xl leading-relaxed text-[#fff8f2]/95 sm:text-2xl sm:leading-[1.8]"
              as="p"
            />
          </div>

          {/* Large Glowing Animated Heart */}
          <div className="my-12 flex justify-center">
            <motion.div
              animate={{ scale: [1, 1.12, 1, 1.07, 1] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              className="relative flex h-32 w-32 items-center justify-center rounded-full bg-[radial-gradient(circle,rgba(244,143,177,0.38)_0%,transparent_70%)]"
            >
              <Heart className="animate-pulse-glow h-20 w-20 fill-[#e15b86] text-[#ffd6e4]" />
            </motion.div>
          </div>

          <h3 className="font-serif-romantic text-3xl font-bold tracking-wider text-[#fff8f2] drop-shadow-[0_0_24px_rgba(244,143,177,0.55)] sm:text-5xl">
            <EditableText
              value={texts.finalLoveBanner}
              onSave={(val) => onUpdateText('finalLoveBanner', val)}
              editMode={editMode}
              as="span"
            />
          </h3>

          <p className="mt-4 text-base text-[#fce4ec]/85 sm:text-xl">
            <EditableText
              value={texts.finalSubtext}
              onSave={(val) => onUpdateText('finalSubtext', val)}
              editMode={editMode}
              as="span"
            />
          </p>

          <div className="mt-10">
            <motion.button
              type="button"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.95 }}
              onClick={openHug}
              className="btn-shimmer inline-flex items-center gap-3 rounded-full border border-[#fff0e6]/50 bg-gradient-to-r from-[#d84c7a] via-[#f48fb1] to-[#e0a899] px-9 py-4 text-lg font-semibold text-white shadow-[0_16px_45px_rgba(244,143,177,0.55)] transition hover:shadow-[0_20px_60px_rgba(244,143,177,0.75)]"
            >
              <span>{texts.finalHugButton}</span>
            </motion.button>
          </div>

          <p className="mt-16 text-xs tracking-widest text-[#e0a899]/60 uppercase">
            A Little World Made Only for You ❤️
          </p>
        </motion.div>
      </div>

      {/* Fullscreen Heart-Filled Hug Celebration Overlay */}
      <AnimatePresence>
        {hugOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setHugOpen(false)}
            className="fixed inset-0 z-[98] flex items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_center,rgba(156,28,74,0.92)_0%,rgba(22,4,12,0.97)_75%)] p-6 backdrop-blur-xl"
          >
            {/* Swirling rising hearts */}
            {HUG_HEARTS.map((h) => (
              <motion.div
                key={h.id}
                initial={{ y: '105vh', x: 0, opacity: 0, scale: 0.6 }}
                animate={{
                  y: '-15vh',
                  x: [0, h.drift, -h.drift * 0.6, h.drift * 0.4],
                  opacity: [0, 1, 1, 0],
                  scale: [0.6, 1.1, 1],
                }}
                transition={{
                  duration: h.duration,
                  delay: h.delay,
                  repeat: Infinity,
                  ease: 'easeOut',
                }}
                style={{ left: h.left }}
                className="pointer-events-none fixed top-0"
              >
                <Heart
                  style={{ width: h.size, height: h.size }}
                  className="fill-[#f8bbd0] text-[#fff8f2] drop-shadow-[0_0_14px_rgba(244,143,177,0.85)]"
                />
              </motion.div>
            ))}

            <button
              type="button"
              onClick={() => setHugOpen(false)}
              aria-label="Close hug overlay"
              className="absolute top-5 right-5 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>

            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 max-w-xl rounded-[2.2rem] border border-[#f8bbd0]/40 bg-[#2a0715]/80 p-8 text-center shadow-[0_30px_90px_rgba(0,0,0,0.6)] backdrop-blur-xl sm:p-12"
            >
              <motion.div
                animate={{ scale: [1, 1.18, 1] }}
                transition={{ duration: 1.4, repeat: Infinity }}
                className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#f48fb1] to-[#d84c7a] shadow-[0_0_40px_rgba(244,143,177,0.85)]"
              >
                <Heart className="h-10 w-10 fill-white text-white" />
              </motion.div>

              <h3 className="font-serif-romantic text-3xl leading-snug font-semibold text-[#fff8f2] sm:text-5xl">
                {texts.hugOverlayMessage}
              </h3>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onTriggerBurst}
                  className="rounded-full bg-gradient-to-r from-[#f48fb1] to-[#e0a899] px-6 py-3 text-sm font-semibold text-[#290714] shadow-lg transition hover:brightness-105"
                >
                  Send More Hearts ❤️
                </button>
                <button
                  type="button"
                  onClick={() => setHugOpen(false)}
                  className="rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-medium text-white hover:bg-white/20"
                >
                  Back to Our World
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import type { GiftTexts } from '../types/gift';
import { EditableText } from './EditableText';

interface OpeningScreenProps {
  texts: GiftTexts;
  editMode: boolean;
  onUpdateText: <K extends keyof GiftTexts>(key: K, value: GiftTexts[K]) => void;
  onOpenSurprise: () => void;
}

const FLYING_HEARTS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  x: (Math.random() - 0.5) * 260,
  y: -140 - Math.random() * 220,
  rotate: (Math.random() - 0.5) * 50,
  scale: 0.65 + Math.random() * 0.85,
  delay: i * 0.04,
}));

const FALLING_PETALS = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  left: `${5 + ((i * 19) % 90)}%`,
  delay: (i % 7) * 0.12,
  duration: 2.2 + (i % 4) * 0.45,
  drift: ((i % 2 === 0 ? 1 : -1) * (30 + (i % 5) * 14)),
}));

export function OpeningScreen({
  texts,
  editMode,
  onUpdateText,
  onOpenSurprise,
}: OpeningScreenProps) {
  const [isOpening, setIsOpening] = useState(false);

  const handleOpenClick = () => {
    if (isOpening) return;
    setIsOpening(true);
    window.setTimeout(() => {
      onOpenSurprise();
    }, 1550);
  };

  return (
    <motion.section
      id="home"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04, filter: 'blur(8px)' }}
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_20%_15%,rgba(230,221,245,0.16),transparent_42%),radial-gradient(circle_at_80%_20%,rgba(244,143,177,0.22),transparent_45%),linear-gradient(160deg,#240714_0%,#4a0e24_48%,#1b0610_100%)] px-5 py-14 text-center"
    >
      {/* Subtle aura rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(248,187,208,0.16)_0%,transparent_65%)] blur-2xl"
      />

      {/* Extra falling rose petals when opening */}
      <AnimatePresence>
        {isOpening &&
          FALLING_PETALS.map((petal) => (
            <motion.span
              key={petal.id}
              initial={{ y: -40, x: 0, opacity: 0, rotate: 0 }}
              animate={{
                y: ['0vh', '105vh'],
                x: [0, petal.drift],
                opacity: [0, 0.95, 0.8, 0],
                rotate: [0, 260],
              }}
              transition={{
                duration: petal.duration,
                delay: petal.delay,
                ease: 'easeIn',
              }}
              style={{ left: petal.left }}
              className="pointer-events-none fixed top-0 z-30 h-4 w-3 rounded-[75%_25%_70%_30%/70%_30%_70%_30%] bg-gradient-to-br from-[#f8bbd0] to-[#d84c7a] shadow-[0_0_12px_rgba(248,187,208,0.5)]"
            />
          ))}
      </AnimatePresence>

      <div className="relative z-30 flex max-w-2xl flex-col items-center">
        {/* Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#e0a899]/35 bg-white/5 px-4 py-1.5 text-xs tracking-[0.22em] text-[#fce4ec] uppercase backdrop-blur-md sm:text-sm"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#f8bbd0]" />
          <EditableText
            value={texts.openingEyebrow}
            onSave={(val) => onUpdateText('openingEyebrow', val)}
            editMode={editMode}
            as="span"
          />
        </motion.div>

        {/* Animated Envelope */}
        <motion.div
          initial={{ opacity: 0, scale: 0.88, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="relative mb-9"
        >
          {/* Flying glowing hearts when opened */}
          <AnimatePresence>
            {isOpening &&
              FLYING_HEARTS.map((h) => (
                <motion.div
                  key={h.id}
                  initial={{ x: 0, y: 0, scale: 0.3, opacity: 0 }}
                  animate={{
                    x: h.x,
                    y: h.y,
                    scale: h.scale,
                    rotate: h.rotate,
                    opacity: [0, 1, 1, 0],
                  }}
                  transition={{ duration: 1.35, delay: h.delay, ease: 'easeOut' }}
                  className="pointer-events-none absolute top-1/2 left-1/2 z-40 -translate-x-1/2 -translate-y-1/2"
                >
                  <Heart className="h-6 w-6 fill-[#f48fb1] text-[#fff8f2] drop-shadow-[0_0_12px_rgba(244,143,177,0.95)]" />
                </motion.div>
              ))}
          </AnimatePresence>

          <motion.div
            whileHover={!isOpening ? { y: -6, scale: 1.02 } : undefined}
            onClick={handleOpenClick}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') handleOpenClick();
            }}
            aria-label="Open romantic envelope"
            className="animate-float-slow relative mx-auto h-48 w-72 cursor-pointer select-none sm:h-56 sm:w-88"
            style={{ perspective: '1000px' }}
          >
            {/* Outer soft rose-gold glow */}
            <div className="absolute -inset-4 rounded-3xl bg-gradient-to-r from-[#f48fb1]/25 via-[#e0a899]/25 to-[#e6ddf5]/25 blur-xl" />

            {/* Envelope Back */}
            <div className="relative h-full w-full overflow-hidden rounded-2xl border border-[#e0a899]/45 bg-gradient-to-br from-[#fff5ea] via-[#fde9df] to-[#f7d8cf] shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
              {/* Rising inner letter preview */}
              <motion.div
                initial={{ y: 26 }}
                animate={isOpening ? { y: -56, scale: 1.02 } : { y: 26 }}
                transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="mx-auto mt-4 flex h-36 w-[86%] flex-col items-center justify-center rounded-xl border border-[#e0a899]/35 bg-[#fffdf9] px-4 shadow-md"
              >
                <Heart className="mb-1.5 h-5 w-5 fill-[#e15b86] text-[#e15b86]" />
                <p className="font-script-romantic text-2xl text-[#6b1633]">For You, Always</p>
                <div className="mt-2 h-0.5 w-20 rounded-full bg-gradient-to-r from-transparent via-[#e0a899] to-transparent" />
              </motion.div>

              {/* Envelope Side & Bottom Folds */}
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(148deg, rgba(247,216,207,0.92) 50%, transparent 50.5%), linear-gradient(212deg, rgba(242,202,193,0.94) 50%, transparent 50.5%)',
                }}
              />
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 sm:h-32"
                style={{
                  clipPath: 'polygon(0 100%, 50% 18%, 100% 100%)',
                  background: 'linear-gradient(180deg, #fae5dc 0%, #efc8bc 100%)',
                }}
              />
            </div>

            {/* Top Envelope Flap */}
            <motion.div
              initial={{ rotateX: 0 }}
              animate={isOpening ? { rotateX: 175 } : { rotateX: 0 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              style={{
                transformOrigin: 'top center',
                clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
              }}
              className="pointer-events-none absolute top-0 right-0 left-0 z-20 h-28 bg-gradient-to-b from-[#fff1e8] to-[#f4cec2] shadow-inner sm:h-32"
            />

            {/* Glowing Heart Wax Seal */}
            <motion.div
              animate={
                isOpening
                  ? { scale: 1.45, opacity: 0, y: -24 }
                  : { scale: [1, 1.09, 1], opacity: 1 }
              }
              transition={
                isOpening
                  ? { duration: 0.45 }
                  : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
              }
              className="absolute top-[47%] left-1/2 z-30 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#fff3e6]/70 bg-gradient-to-br from-[#d94673] via-[#9f1d48] to-[#5e0c28] shadow-[0_0_28px_rgba(244,143,177,0.9)]"
            >
              <Heart className="h-6 w-6 fill-[#ffe4ee] text-[#ffe4ee]" />
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Romantic Greeting */}
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="font-serif-romantic text-rose-gold-gradient text-4xl font-semibold tracking-wide sm:text-6xl"
        >
          <EditableText
            value={texts.openingGreeting}
            onSave={(val) => onUpdateText('openingGreeting', val)}
            editMode={editMode}
            as="span"
          />
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.55 }}
          className="mt-3 text-base text-[#fce4ec]/90 sm:text-xl"
        >
          <EditableText
            value={texts.openingSubtext}
            onSave={(val) => onUpdateText('openingSubtext', val)}
            editMode={editMode}
            as="span"
          />
        </motion.p>

        {/* CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="mt-9"
        >
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
            disabled={isOpening}
            onClick={handleOpenClick}
            className="btn-shimmer inline-flex items-center gap-2.5 rounded-full border border-[#fff0e6]/45 bg-gradient-to-r from-[#d84c7a] via-[#e26d8d] to-[#e0a899] px-8 py-4 text-base font-semibold tracking-wide text-white shadow-[0_14px_40px_rgba(216,76,122,0.5)] transition hover:shadow-[0_18px_50px_rgba(244,143,177,0.7)] disabled:opacity-75 sm:text-lg"
          >
            <span>{isOpening ? 'Opening Your Universe...' : texts.openingButton}</span>
          </motion.button>
        </motion.div>
      </div>
    </motion.section>
  );
}

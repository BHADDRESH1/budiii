import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, Sparkles } from 'lucide-react';
import type { GiftTexts } from '../types/gift';
import { EditableText } from './EditableText';

interface FirstLoveMessageProps {
  texts: GiftTexts;
  editMode: boolean;
  onUpdateText: <K extends keyof GiftTexts>(key: K, value: GiftTexts[K]) => void;
}

export function FirstLoveMessage({ texts, editMode, onUpdateText }: FirstLoveMessageProps) {
  const fullText = texts.firstMessageBody;
  const [charCount, setCharCount] = useState(0);
  const [skipped, setSkipped] = useState(false);

  const typingDone = editMode || skipped || charCount >= fullText.length;

  useEffect(() => {
    if (editMode) return;

    const interval = window.setInterval(() => {
      setCharCount((prev) => {
        if (prev >= fullText.length) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 26);

    return () => window.clearInterval(interval);
  }, [fullText, editMode]);

  const handleRevealImmediately = () => {
    setCharCount(fullText.length);
    setSkipped(true);
  };

  const scrollToMemories = () => {
    const el = document.querySelector('#memories');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="first-message"
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_top_right,rgba(230,221,245,0.22),transparent_48%),radial-gradient(circle_at_bottom_left,rgba(244,143,177,0.22),transparent_50%),linear-gradient(175deg,#2a0817_0%,#4b1128_50%,#320a1b_100%)] px-5 pt-28 pb-20 text-center"
    >
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-30 mx-auto max-w-3xl"
      >
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#e6ddf5]/30 bg-white/5 px-4 py-1 text-xs uppercase tracking-[0.28em] text-[#e6ddf5]">
          <Sparkles className="h-3.5 w-3.5 text-[#f8bbd0]" />
          <span>From My Heart</span>
        </div>

        <h2 className="font-serif-romantic text-rose-gold-gradient text-3xl leading-tight font-semibold sm:text-5xl md:text-6xl">
          <EditableText
            value={texts.firstMessageHeading}
            onSave={(val) => onUpdateText('firstMessageHeading', val)}
            editMode={editMode}
            as="span"
          />
        </h2>

        <div
          onClick={!typingDone ? handleRevealImmediately : undefined}
          title={!typingDone ? 'Tap to finish typing' : undefined}
          className="relative mt-9 rounded-3xl border border-[#e0a899]/30 bg-[#1e0611]/55 p-7 shadow-[0_24px_70px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-11"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 rounded-full border border-[#e0a899]/40 bg-[#3a0d22] px-4 py-0.5 text-xs tracking-widest text-[#f8bbd0]"
          >
            ♥
          </div>

          {editMode ? (
            <EditableText
              value={texts.firstMessageBody}
              onSave={(val) => onUpdateText('firstMessageBody', val)}
              editMode={editMode}
              multiline
              className="font-serif-romantic text-xl leading-relaxed text-[#fff8f2]/95 sm:text-2xl"
              as="p"
            />
          ) : (
            <p className="font-serif-romantic min-h-[180px] text-xl leading-relaxed text-[#fff8f2]/95 sm:text-2xl sm:leading-[1.75]">
              {fullText.slice(0, charCount)}
              {!typingDone && (
                <span className="ml-0.5 inline-block h-6 w-0.5 animate-pulse bg-[#f8bbd0] align-middle" />
              )}
            </p>
          )}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: typingDone || editMode ? 1 : 0.72, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mt-10"
        >
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
            onClick={scrollToMemories}
            className="btn-shimmer inline-flex items-center gap-3 rounded-full border border-[#fff0e6]/40 bg-gradient-to-r from-[#e0a899] via-[#f48fb1] to-[#d84c7a] px-8 py-4 text-base font-semibold text-[#230612] shadow-[0_12px_36px_rgba(244,143,177,0.45)] transition hover:shadow-[0_16px_46px_rgba(244,143,177,0.65)] sm:text-lg"
          >
            <span>{texts.firstMessageButton}</span>
            <ArrowDown className="h-4 w-4 animate-bounce" />
          </motion.button>
        </motion.div>
      </motion.div>
    </section>
  );
}

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, MailOpen } from 'lucide-react';
import type { GiftTexts } from '../types/gift';
import { EditableText } from './EditableText';

interface LoveLetterSectionProps {
  texts: GiftTexts;
  editMode: boolean;
  onUpdateText: <K extends keyof GiftTexts>(key: K, value: GiftTexts[K]) => void;
}

const DECORATIVE_PETALS = [
  { top: '8%', left: '5%', rotate: -22 },
  { top: '18%', right: '6%', rotate: 34 },
  { bottom: '12%', left: '8%', rotate: 18 },
  { bottom: '10%', right: '5%', rotate: -28 },
];

export function LoveLetterSection({
  texts,
  editMode,
  onUpdateText,
}: LoveLetterSectionProps) {
  const [sealOpen, setSealOpen] = useState(true);

  return (
    <section
      id="love-letter"
      className="relative overflow-hidden bg-[radial-gradient(circle_at_50%_20%,rgba(248,187,208,0.22),transparent_55%),linear-gradient(180deg,#290818_0%,#4b132b_50%,#2b0918_100%)] px-4 py-24 sm:px-8"
    >
      {/* Floating rose petal accents around the letter */}
      {DECORATIVE_PETALS.map((petal, idx) => (
        <motion.div
          key={idx}
          aria-hidden="true"
          animate={{ y: [0, -10, 0], rotate: [petal.rotate, petal.rotate + 8, petal.rotate] }}
          transition={{ duration: 5 + idx, repeat: Infinity, ease: 'easeInOut' }}
          style={petal}
          className="pointer-events-none absolute hidden h-8 w-5 rounded-[75%_25%_70%_30%/70%_30%_70%_30%] bg-gradient-to-br from-[#f8bbd0]/65 to-[#c23b68]/65 blur-[0.3px] md:block"
        />
      ))}

      <div className="relative z-30 mx-auto max-w-3xl">
        {/* Glowing Envelope Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="mb-8 flex flex-col items-center text-center"
        >
          <button
            type="button"
            onClick={() => setSealOpen((prev) => !prev)}
            title={sealOpen ? 'Fold letter' : 'Open letter'}
            className="group relative mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-[#f8bbd0]/45 bg-gradient-to-br from-[#d84c7a] to-[#7c1638] text-[#fff8f2] shadow-[0_0_32px_rgba(244,143,177,0.55)] transition hover:scale-105"
          >
            <MailOpen className="h-7 w-7" />
          </button>

          <h2 className="font-script-romantic text-4xl text-[#fff3e8] drop-shadow-[0_4px_20px_rgba(244,143,177,0.4)] sm:text-6xl">
            <EditableText
              value={texts.letterHeading}
              onSave={(val) => onUpdateText('letterHeading', val)}
              editMode={editMode}
              as="span"
            />
          </h2>
        </motion.div>

        {/* Cream Paper Letter */}
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          animate={sealOpen ? { opacity: 1, scaleY: 1 } : { opacity: 0.75, scaleY: 0.96 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="paper-texture relative overflow-hidden rounded-[2rem] border-2 border-[#e0a899]/55 p-7 text-[#3d1826] shadow-[0_30px_90px_rgba(0,0,0,0.55),inset_0_0_60px_rgba(224,168,153,0.18)] sm:p-12 md:p-14"
        >
          {/* Delicate inner stationery border */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-4 rounded-[1.4rem] border border-[#d4a373]/30"
          />

          <div className="relative z-10">
            {editMode ? (
              <EditableText
                value={texts.letterBody}
                onSave={(val) => onUpdateText('letterBody', val)}
                editMode={editMode}
                multiline
                className="font-serif-romantic whitespace-pre-line text-xl leading-relaxed text-[#3d1826] sm:text-2xl"
                inputClassName="!bg-[#36101f] !text-[#fff8f2]"
                as="div"
              />
            ) : (
              <div className="font-serif-romantic space-y-5 whitespace-pre-line text-lg leading-[1.85] text-[#3a1623] sm:text-xl md:text-[22px]">
                {texts.letterBody}
              </div>
            )}

            <div className="mt-8 flex items-center justify-end gap-2 text-[#b0305d]">
              <Heart className="h-5 w-5 fill-[#d84c7a] text-[#d84c7a]" />
              <span className="font-script-romantic text-2xl">Always & Forever</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

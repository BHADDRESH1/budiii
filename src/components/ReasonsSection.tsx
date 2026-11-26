import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Heart, Pencil, Plus, Sparkles, Trash2 } from 'lucide-react';
import type { GiftTexts, LoveReason } from '../types/gift';
import { EditableText } from './EditableText';

interface ReasonsSectionProps {
  reasons: LoveReason[];
  texts: GiftTexts;
  editMode: boolean;
  onUpdateText: <K extends keyof GiftTexts>(key: K, value: GiftTexts[K]) => void;
  onRevealAnotherReason: () => void;
  onAddCustomReason: (text: string) => void;
  onUpdateReason: (id: string, text: string) => void;
  onDeleteReason: (id: string) => void;
}

export function ReasonsSection({
  reasons,
  texts,
  editMode,
  onUpdateText,
  onRevealAnotherReason,
  onAddCustomReason,
  onUpdateReason,
  onDeleteReason,
}: ReasonsSectionProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [newReason, setNewReason] = useState('');

  return (
    <section
      id="reasons"
      className="relative overflow-hidden bg-[radial-gradient(circle_at_80%_20%,rgba(230,221,245,0.22),transparent_42%),radial-gradient(circle_at_15%_80%,rgba(248,187,208,0.2),transparent_48%),linear-gradient(170deg,#240715_0%,#420e25_50%,#290818_100%)] px-5 py-24 sm:px-8"
    >
      <div className="relative z-30 mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#f8bbd0]/30 bg-white/5 px-4 py-1 text-xs tracking-[0.25em] text-[#f8bbd0] uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            Endlessly Yours
          </span>
          <h2 className="font-serif-romantic text-rose-gold-gradient mt-4 text-4xl font-semibold sm:text-5xl md:text-6xl">
            <EditableText
              value={texts.reasonsHeading}
              onSave={(val) => onUpdateText('reasonsHeading', val)}
              editMode={editMode}
              as="span"
            />
          </h2>
          <p className="mt-4 text-sm text-[#fce4ec]/80 sm:text-base">
            <EditableText
              value={texts.reasonsSubheading}
              onSave={(val) => onUpdateText('reasonsSubheading', val)}
              editMode={editMode}
              as="span"
            />
          </p>
        </motion.div>

        {/* Reasons Grid */}
        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <AnimatePresence initial={false}>
            {reasons.map((reason, idx) => {
              const isEditing = editingId === reason.id;
              return (
                <motion.div
                  key={reason.id}
                  layout
                  initial={{ opacity: 0, scale: 0.88, y: 24 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  whileHover={{ y: -6, scale: 1.02 }}
                  transition={{ duration: 0.45, delay: Math.min(idx * 0.04, 0.3) }}
                  className="group relative flex flex-col justify-between rounded-3xl border border-[#e0a899]/30 bg-gradient-to-br from-white/12 via-white/6 to-[#f48fb1]/10 p-6 shadow-[0_14px_40px_rgba(0,0,0,0.28)] backdrop-blur-xl"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-[#f48fb1]/30 to-[#e0a899]/20 text-xs font-bold text-[#f8bbd0]">
                      #{idx + 1}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {editMode && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(reason.id);
                              setDraft(reason.text);
                            }}
                            aria-label="Edit reason"
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-[#f8bbd0] hover:bg-white/20"
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                          {reasons.length > 1 && (
                            <button
                              type="button"
                              onClick={() => onDeleteReason(reason.id)}
                              aria-label="Delete reason"
                              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-[#ffb3c6] hover:bg-red-500/70 hover:text-white"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          )}
                        </>
                      )}
                      <Heart className="h-4 w-4 fill-[#f48fb1]/75 text-[#f8bbd0] transition-transform duration-300 group-hover:scale-125" />
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="space-y-2">
                      <textarea
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        rows={3}
                        className="w-full rounded-xl border border-[#f8bbd0]/40 bg-black/40 p-2.5 text-sm text-white focus:outline-none"
                      />
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-full border border-white/20 px-2.5 py-1 text-xs text-white/80"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateReason(reason.id, draft.trim() || reason.text);
                            setEditingId(null);
                          }}
                          className="inline-flex items-center gap-1 rounded-full bg-[#f48fb1] px-3 py-1 text-xs font-semibold text-[#290714]"
                        >
                          <Check className="h-3 w-3" />
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="font-serif-romantic text-xl leading-snug font-medium text-[#fff8f2]">
                      {reason.text}
                    </p>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Give Me Another Reason + Custom Add */}
        <div className="mt-12 flex flex-col items-center gap-5">
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onRevealAnotherReason}
            className="btn-shimmer inline-flex items-center gap-2.5 rounded-full border border-[#fff0e6]/45 bg-gradient-to-r from-[#d84c7a] via-[#f48fb1] to-[#e0a899] px-8 py-4 text-base font-semibold text-white shadow-[0_14px_40px_rgba(244,143,177,0.45)] transition hover:shadow-[0_18px_50px_rgba(244,143,177,0.7)]"
          >
            <Sparkles className="h-4 w-4" />
            <span>Give Me Another Reason ❤️</span>
          </motion.button>

          {editMode && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newReason.trim()) return;
                onAddCustomReason(newReason.trim());
                setNewReason('');
              }}
              className="flex w-full max-w-md items-center gap-2 rounded-full border border-white/20 bg-black/30 p-1.5 backdrop-blur-md"
            >
              <input
                type="text"
                value={newReason}
                onChange={(e) => setNewReason(e.target.value)}
                placeholder="Write your own custom reason..."
                className="flex-1 bg-transparent px-4 py-2 text-sm text-white placeholder:text-white/45 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-full bg-[#f48fb1] px-4 py-2 text-xs font-semibold text-[#290714]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

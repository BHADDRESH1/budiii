import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  Check,
  Compass,
  Heart,
  Pencil,
  Plus,
  Smile,
  Sparkles,
  Stars,
  Sun,
  Trash2,
} from 'lucide-react';
import type { DreamItem, GiftTexts } from '../types/gift';
import { EditableText } from './EditableText';

interface DreamsSectionProps {
  dreams: DreamItem[];
  texts: GiftTexts;
  editMode: boolean;
  onUpdateText: <K extends keyof GiftTexts>(key: K, value: GiftTexts[K]) => void;
  onToggleDreamWish: (id: string) => void;
  onUpdateDream: (id: string, title: string, note: string) => void;
  onAddDream: (title: string, note: string) => void;
  onDeleteDream: (id: string) => void;
}

function DreamIcon({ name }: { name: string }) {
  switch (name) {
    case 'sunset':
      return <Sun className="h-5 w-5" />;
    case 'laugh':
      return <Smile className="h-5 w-5" />;
    case 'compass':
      return <Compass className="h-5 w-5" />;
    case 'award':
      return <Award className="h-5 w-5" />;
    case 'heart':
      return <Heart className="h-5 w-5 fill-current" />;
    default:
      return <Sparkles className="h-5 w-5" />;
  }
}

const STARS = Array.from({ length: 34 }, (_, i) => ({
  id: i,
  top: `${(i * 29) % 88}%`,
  left: `${(i * 41) % 96}%`,
  size: i % 3 === 0 ? 3 : 2,
  delay: (i % 6) * 0.4,
}));

export function DreamsSection({
  dreams,
  texts,
  editMode,
  onUpdateText,
  onToggleDreamWish,
  onUpdateDream,
  onAddDream,
  onDeleteDream,
}: DreamsSectionProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [titleDraft, setTitleDraft] = useState('');
  const [noteDraft, setNoteDraft] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newNote, setNewNote] = useState('');

  return (
    <section
      id="our-dreams"
      className="relative overflow-hidden bg-[radial-gradient(circle_at_50%_100%,rgba(255,168,148,0.34),transparent_52%),radial-gradient(circle_at_80%_20%,rgba(230,221,245,0.22),transparent_45%),linear-gradient(180deg,#250b24_0%,#471a38_38%,#8a3456_74%,#c9746b_100%)] px-5 py-24 sm:px-8"
    >
      {/* Twinkling starfield */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {STARS.map((star) => (
          <motion.span
            key={star.id}
            animate={{ opacity: [0.25, 1, 0.25], scale: [1, 1.35, 1] }}
            transition={{ duration: 3 + (star.id % 3), delay: star.delay, repeat: Infinity }}
            style={{
              top: star.top,
              left: star.left,
              width: star.size,
              height: star.size,
            }}
            className="absolute rounded-full bg-[#fff8f2] shadow-[0_0_8px_rgba(255,248,242,0.9)]"
          />
        ))}
      </div>

      <div className="relative z-30 mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#fff3e6]/30 bg-white/10 px-4 py-1 text-xs tracking-[0.25em] text-[#fff3e6] uppercase backdrop-blur-md">
            <Stars className="h-3.5 w-3.5 text-[#ffd4b8]" />
            Our Future Together
          </span>
          <h2 className="font-serif-romantic mt-4 text-4xl font-semibold text-[#fffaf5] drop-shadow-[0_4px_20px_rgba(0,0,0,0.3)] sm:text-5xl md:text-6xl">
            <EditableText
              value={texts.dreamsHeading}
              onSave={(val) => onUpdateText('dreamsHeading', val)}
              editMode={editMode}
              as="span"
            />
          </h2>
          <p className="mt-4 text-sm text-[#fff3e6]/85 sm:text-base">
            <EditableText
              value={texts.dreamsSubheading}
              onSave={(val) => onUpdateText('dreamsSubheading', val)}
              editMode={editMode}
              as="span"
            />
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {dreams.map((dream, idx) => {
            const isEditing = editingId === dream.id;
            return (
              <motion.article
                key={dream.id}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                whileHover={{ y: -6 }}
                transition={{ duration: 0.5, delay: Math.min(idx * 0.06, 0.3) }}
                onClick={() => {
                  if (!isEditing && !editMode) onToggleDreamWish(dream.id);
                }}
                className={`group relative cursor-pointer rounded-3xl border p-6 backdrop-blur-xl transition ${
                  dream.wished
                    ? 'border-[#ffe2c4]/70 bg-[#2d0c1e]/75 shadow-[0_20px_50px_rgba(255,212,184,0.28)]'
                    : 'border-white/20 bg-[#240919]/55 shadow-[0_18px_45px_rgba(0,0,0,0.32)] hover:border-[#f8bbd0]/45'
                }`}
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ffd4b8]/30 to-[#f48fb1]/30 text-[#ffe8d6]">
                    <DreamIcon name={dream.icon} />
                  </div>

                  <div className="flex items-center gap-1.5">
                    {editMode && (
                      <>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingId(dream.id);
                            setTitleDraft(dream.title);
                            setNoteDraft(dream.note);
                          }}
                          aria-label="Edit dream"
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-[#ffd4b8] hover:bg-white/20"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        {dreams.length > 1 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteDream(dream.id);
                            }}
                            aria-label="Delete dream"
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-[#ffb3c6] hover:bg-red-500/70 hover:text-white"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleDreamWish(dream.id);
                      }}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                        dream.wished
                          ? 'bg-[#ffd4b8] text-[#350d1c]'
                          : 'border border-white/20 bg-white/5 text-white/75'
                      }`}
                    >
                      {dream.wished ? "Can't wait ✨" : 'Make a wish'}
                    </button>
                  </div>
                </div>

                {isEditing ? (
                  <div className="space-y-2.5" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="text"
                      value={titleDraft}
                      onChange={(e) => setTitleDraft(e.target.value)}
                      className="w-full rounded-xl border border-white/25 bg-black/40 px-3 py-1.5 text-sm text-white focus:outline-none"
                    />
                    <textarea
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      rows={2}
                      className="w-full rounded-xl border border-white/25 bg-black/40 px-3 py-1.5 text-xs text-white focus:outline-none"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-full border border-white/20 px-3 py-1 text-xs text-white/80"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateDream(
                            dream.id,
                            titleDraft.trim() || dream.title,
                            noteDraft.trim() || dream.note
                          );
                          setEditingId(null);
                        }}
                        className="inline-flex items-center gap-1 rounded-full bg-[#ffd4b8] px-3 py-1 text-xs font-semibold text-[#350d1c]"
                      >
                        <Check className="h-3 w-3" />
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <h3 className="font-serif-romantic text-2xl font-semibold text-[#fffaf5]">
                      {dream.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#fff3e6]/80">{dream.note}</p>
                  </>
                )}
              </motion.article>
            );
          })}
        </div>

        {editMode && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newTitle.trim()) return;
              onAddDream(
                newTitle.trim(),
                newNote.trim() || 'Another beautiful chapter waiting for us.'
              );
              setNewTitle('');
              setNewNote('');
            }}
            className="mx-auto mt-10 flex max-w-2xl flex-col gap-2 rounded-3xl border border-white/20 bg-[#240919]/75 p-4 backdrop-blur-md sm:flex-row"
          >
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Add a dream together..."
              className="flex-1 rounded-2xl border border-white/15 bg-black/25 px-4 py-2 text-sm text-white placeholder:text-white/50 focus:outline-none"
            />
            <input
              type="text"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Sweet note (optional)"
              className="flex-1 rounded-2xl border border-white/15 bg-black/25 px-4 py-2 text-sm text-white placeholder:text-white/50 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[#ffd4b8] px-5 py-2 text-xs font-semibold text-[#350d1c]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Dream
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

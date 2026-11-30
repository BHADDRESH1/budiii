import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  ImagePlus,
  Pencil,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { GiftTexts, PhotoMemory } from '../types/gift';
import { EditableText } from './EditableText';

interface PhotoGalleryProps {
  photos: PhotoMemory[];
  texts: GiftTexts;
  editMode: boolean;
  onUpdateText: <K extends keyof GiftTexts>(key: K, value: GiftTexts[K]) => void;
  onUploadMultiplePhotos: (files: File[]) => Promise<void>;
  onReplacePhoto: (id: string, file: File) => Promise<void>;
  onUpdateCaption: (id: string, caption: string) => void;
  onRemovePhoto: (id: string) => void;
}

function useMediaUrl(blob: Blob | null, fallbackUrl?: string): string | null {
  const objectUrl = useMemo(() => (blob ? URL.createObjectURL(blob) : null), [blob]);
  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);
  return objectUrl || fallbackUrl || null;
}

interface PhotoCardProps {
  photo: PhotoMemory;
  index: number;
  editMode: boolean;
  onOpenLightbox: () => void;
  onReplace: (file: File) => Promise<void>;
  onUpdateCaption: (caption: string) => void;
  onRemove: () => void;
}

function PhotoCard({
  photo,
  index,
  editMode,
  onOpenLightbox,
  onReplace,
  onUpdateCaption,
  onRemove,
}: PhotoCardProps) {
  const thumbUrl = useMediaUrl(
    photo.thumbnailBlob || photo.imageBlob,
    photo.thumbnailUrl || photo.imageUrl
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [editingCaption, setEditingCaption] = useState(false);
  const [captionDraft, setCaptionDraft] = useState(photo.caption);
  const [busy, setBusy] = useState(false);

  const tiltDeg = index % 3 === 0 ? -1.4 : index % 3 === 1 ? 1.2 : -0.6;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      await onReplace(file);
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const commitCaption = () => {
    const cleaned = captionDraft.trim();
    onUpdateCaption(cleaned || photo.caption);
    setEditingCaption(false);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 28, rotate: tiltDeg }}
      whileInView={{ opacity: 1, y: 0, rotate: tiltDeg }}
      whileHover={{ y: -8, rotate: 0, scale: 1.015 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col rounded-3xl border border-[#e0a899]/35 bg-gradient-to-b from-[#fffaf5] to-[#f9ece4] p-3.5 pb-5 text-[#38101f] shadow-[0_20px_50px_rgba(0,0,0,0.35),0_0_24px_rgba(244,143,177,0.14)]"
    >
      {/* Decorative scrapbook tape */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-2.5 left-1/2 z-10 h-5 w-20 -translate-x-1/2 rotate-[-2deg] rounded-sm border border-white/40 bg-[#f8bbd0]/45 shadow-sm backdrop-blur-sm"
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Image or graceful empty state */}
      <div className="relative aspect-[4/4.2] w-full overflow-hidden rounded-2xl border border-[#e0a899]/30 bg-gradient-to-br from-[#fce4ec] via-[#f6e6f5] to-[#fdf3ea]">
        {thumbUrl ? (
          <>
            <button
              type="button"
              onClick={onOpenLightbox}
              className="block h-full w-full cursor-zoom-in overflow-hidden focus:outline-none"
              aria-label={`View photo: ${photo.caption}`}
            >
              <img
                src={thumbUrl}
                alt={photo.caption}
                loading="lazy"
                className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-108"
              />
            </button>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2a0715]/35 via-transparent to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />
          </>
        ) : (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex h-full w-full flex-col items-center justify-center px-5 text-center transition hover:bg-[#f8bbd0]/15"
          >
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full border border-[#d84c7a]/25 bg-white/80 text-[#b0305d] shadow-md transition group-hover:scale-110">
              {busy ? (
                <RefreshCw className="h-6 w-6 animate-spin" />
              ) : (
                <Camera className="h-6 w-6" />
              )}
            </div>
            <p className="font-serif-romantic text-xl font-semibold text-[#5a142d]">
              Waiting for our photo
            </p>
            <p className="mt-1 text-xs text-[#7c354d]/80">
              Tap to add a special memory here
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#d84c7a] to-[#c98a7a] px-4 py-1.5 text-xs font-semibold text-white shadow">
              <Upload className="h-3.5 w-3.5" />
              Upload Photo
            </span>
          </button>
        )}

        {/* Quick Replace / Remove overlay controls */}
        {(thumbUrl || editMode) && (
          <div
            className={`absolute top-2.5 right-2.5 flex items-center gap-1.5 transition duration-200 ${
              editMode ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}
          >
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title={thumbUrl ? 'Replace photo' : 'Upload photo'}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#240714]/80 text-[#fff8f2] shadow backdrop-blur-md transition hover:bg-[#d84c7a]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} />
            </button>
            {(thumbUrl || !photo.isDefaultSlot) && (
              <button
                type="button"
                onClick={onRemove}
                title={photo.isDefaultSlot ? 'Clear photo' : 'Delete card'}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#240714]/80 text-[#ffb3c6] shadow backdrop-blur-md transition hover:bg-red-600 hover:text-white"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Scrapbook Caption */}
      <div className="mt-4 flex flex-1 flex-col justify-between px-1.5">
        {editingCaption ? (
          <div>
            <textarea
              value={captionDraft}
              onChange={(e) => setCaptionDraft(e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-[#d84c7a]/40 bg-white px-3 py-2 text-sm text-[#38101f] focus:border-[#d84c7a] focus:outline-none"
              autoFocus
            />
            <div className="mt-2 flex justify-end gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setCaptionDraft(photo.caption);
                  setEditingCaption(false);
                }}
                className="rounded-full border border-[#38101f]/20 px-2.5 py-1 text-xs text-[#5a142d]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={commitCaption}
                className="inline-flex items-center gap-1 rounded-full bg-[#b0305d] px-3 py-1 text-xs font-medium text-white"
              >
                <Check className="h-3 w-3" />
                Save
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-start justify-between gap-2">
            <p className="font-serif-romantic text-lg leading-snug font-medium text-[#3f1122]">
              {photo.caption}
            </p>
            <button
              type="button"
              onClick={() => {
                setCaptionDraft(photo.caption);
                setEditingCaption(true);
              }}
              aria-label="Edit caption"
              title="Edit caption"
              className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#d84c7a]/25 text-[#9c385a] transition hover:bg-[#fce4ec] ${
                editMode ? 'opacity-100' : 'opacity-65 hover:opacity-100'
              }`}
            >
              <Pencil className="h-3 w-3" />
            </button>
          </div>
        )}

        <div className="mt-3 flex items-center justify-between border-t border-[#e0a899]/25 pt-2.5 text-[11px] tracking-widest text-[#9c5a6c] uppercase">
          <span>{photo.dateLabel || `Memory #${index + 1}`}</span>
          <Heart className="h-3.5 w-3.5 fill-[#e15b86]/70 text-[#e15b86]" />
        </div>
      </div>
    </motion.article>
  );
}

export function PhotoGallery({
  photos,
  texts,
  editMode,
  onUpdateText,
  onUploadMultiplePhotos,
  onReplacePhoto,
  onUpdateCaption,
  onRemovePhoto,
}: PhotoGalleryProps) {
  const multiInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [lightboxId, setLightboxId] = useState<string | null>(null);
  const [lightboxCaptionEdit, setLightboxCaptionEdit] = useState(false);
  const [lightboxDraft, setLightboxDraft] = useState('');

  const uploadedPhotos = useMemo(
    () => photos.filter((p) => p.imageBlob !== null || Boolean(p.imageUrl)),
    [photos]
  );
  const activeLightboxIndex = useMemo(
    () => uploadedPhotos.findIndex((p) => p.id === lightboxId),
    [uploadedPhotos, lightboxId]
  );
  const activePhoto = activeLightboxIndex >= 0 ? uploadedPhotos[activeLightboxIndex] : null;
  const activePhotoUrl = useMediaUrl(activePhoto?.imageBlob ?? null, activePhoto?.imageUrl);

  useEffect(() => {
    if (!activePhoto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxId(null);
      if (e.key === 'ArrowRight' && uploadedPhotos.length > 1) {
        const next = uploadedPhotos[(activeLightboxIndex + 1) % uploadedPhotos.length];
        setLightboxId(next.id);
      }
      if (e.key === 'ArrowLeft' && uploadedPhotos.length > 1) {
        const prev =
          uploadedPhotos[(activeLightboxIndex - 1 + uploadedPhotos.length) % uploadedPhotos.length];
        setLightboxId(prev.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePhoto, activeLightboxIndex, uploadedPhotos]);

  const handleFiles = async (fileList: FileList | File[]) => {
    const images = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (images.length === 0) return;
    setIsUploading(true);
    try {
      await onUploadMultiplePhotos(images);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <section
      id="memories"
      className="relative overflow-hidden bg-[radial-gradient(circle_at_15%_10%,rgba(248,187,208,0.18),transparent_42%),radial-gradient(circle_at_85%_85%,rgba(230,221,245,0.2),transparent_48%),linear-gradient(180deg,#320a1b_0%,#4b1129_52%,#2a0817_100%)] px-5 py-24 sm:px-8"
    >
      <div className="relative z-30 mx-auto max-w-6xl">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#f8bbd0]/30 bg-white/5 px-4 py-1 text-xs tracking-[0.25em] text-[#f8bbd0] uppercase">
            Our Scrapbook
          </span>
          <h2 className="font-serif-romantic text-rose-gold-gradient mt-4 text-4xl font-semibold sm:text-5xl md:text-6xl">
            <EditableText
              value={texts.galleryHeading}
              onSave={(val) => onUpdateText('galleryHeading', val)}
              editMode={editMode}
              as="span"
            />
          </h2>
          <p className="mt-4 text-sm text-[#fce4ec]/80 sm:text-base">
            <EditableText
              value={texts.gallerySubheading}
              onSave={(val) => onUpdateText('gallerySubheading', val)}
              editMode={editMode}
              as="span"
            />
          </p>
        </motion.div>

        {/* Multi-Photo Upload Dropzone */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files.length > 0) {
              void handleFiles(e.dataTransfer.files);
            }
          }}
          className={`mt-10 flex flex-col items-center justify-between gap-4 rounded-3xl border-2 border-dashed p-5 transition sm:flex-row sm:px-7 ${
            isDragging
              ? 'border-[#f8bbd0] bg-[#f48fb1]/20'
              : 'border-[#e0a899]/40 bg-[#1e0611]/45 backdrop-blur-md'
          }`}
        >
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#f48fb1]/30 to-[#e0a899]/25 text-[#f8bbd0] sm:flex">
              <ImagePlus className="h-6 w-6" />
            </div>
            <div>
              <p className="font-serif-romantic text-xl font-medium text-[#fff8f2]">
                Add Our Personal Photos
              </p>
              <p className="text-xs text-[#fce4ec]/75 sm:text-sm">
                Upload one or multiple photos at once. Everything is saved persistently in your browser.
              </p>
            </div>
          </div>

          <input
            ref={multiInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files) void handleFiles(e.target.files);
              e.target.value = '';
            }}
          />

          <button
            type="button"
            disabled={isUploading}
            onClick={() => multiInputRef.current?.click()}
            className="btn-shimmer inline-flex shrink-0 items-center gap-2 rounded-full bg-gradient-to-r from-[#f48fb1] to-[#e0a899] px-6 py-3 text-sm font-semibold text-[#290714] shadow-lg transition hover:brightness-105 disabled:opacity-60"
          >
            <Upload className="h-4 w-4" />
            <span>{isUploading ? 'Optimizing Photos...' : 'Upload Photos'}</span>
          </button>
        </motion.div>

        {/* Scrapbook Grid */}
        <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo, index) => (
            <PhotoCard
              key={photo.id}
              photo={photo}
              index={index}
              editMode={editMode}
              onOpenLightbox={() => {
                setLightboxDraft(photo.caption);
                setLightboxCaptionEdit(false);
                setLightboxId(photo.id);
              }}
              onReplace={(file) => onReplacePhoto(photo.id, file)}
              onUpdateCaption={(caption) => onUpdateCaption(photo.id, caption)}
              onRemove={() => onRemovePhoto(photo.id)}
            />
          ))}
        </div>
      </div>

      {/* Fullscreen Romantic Lightbox */}
      <AnimatePresence>
        {activePhoto && activePhotoUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxId(null)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-[#100309]/92 p-4 backdrop-blur-xl sm:p-8"
          >
            <button
              type="button"
              onClick={() => setLightboxId(null)}
              aria-label="Close lightbox"
              className="absolute top-4 right-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>

            {uploadedPhotos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    const prev =
                      uploadedPhotos[
                        (activeLightboxIndex - 1 + uploadedPhotos.length) % uploadedPhotos.length
                      ];
                    setLightboxId(prev.id);
                  }}
                  aria-label="Previous photo"
                  className="absolute left-3 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white transition hover:bg-white/20 sm:left-6"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    const next = uploadedPhotos[(activeLightboxIndex + 1) % uploadedPhotos.length];
                    setLightboxId(next.id);
                  }}
                  aria-label="Next photo"
                  className="absolute right-3 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white transition hover:bg-white/20 sm:right-6"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}

            <motion.div
              key={activePhoto.id}
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[90vh] max-w-4xl flex-col items-center overflow-hidden rounded-3xl border border-[#e0a899]/35 bg-[#1d0611] p-3 shadow-2xl sm:p-5"
            >
              <img
                src={activePhotoUrl}
                alt={activePhoto.caption}
                className="max-h-[68vh] w-auto rounded-2xl object-contain"
              />

              <div className="mt-4 w-full max-w-2xl text-center">
                {lightboxCaptionEdit ? (
                  <div className="flex flex-col gap-2">
                    <input
                      type="text"
                      value={lightboxDraft}
                      onChange={(e) => setLightboxDraft(e.target.value)}
                      className="w-full rounded-xl border border-[#f8bbd0]/40 bg-black/40 px-4 py-2 text-center text-sm text-white focus:outline-none"
                    />
                    <div className="flex justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => setLightboxCaptionEdit(false)}
                        className="rounded-full border border-white/20 px-3 py-1 text-xs text-white/80"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateCaption(
                            activePhoto.id,
                            lightboxDraft.trim() || activePhoto.caption
                          );
                          setLightboxCaptionEdit(false);
                        }}
                        className="rounded-full bg-[#f48fb1] px-4 py-1 text-xs font-semibold text-[#290714]"
                      >
                        Save Caption
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <p className="font-serif-romantic text-xl text-[#fff8f2] sm:text-2xl">
                      {activePhoto.caption}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setLightboxDraft(activePhoto.caption);
                        setLightboxCaptionEdit(true);
                      }}
                      aria-label="Edit photo caption"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#f8bbd0] hover:bg-white/20"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

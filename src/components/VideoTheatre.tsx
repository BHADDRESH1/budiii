import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Film,
  Maximize2,
  Pause,
  Pencil,
  Play,
  RefreshCw,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ROMANTIC_VIDEO_PRESETS } from '../data/defaults';
import type { GiftTexts, VideoMemory } from '../types/gift';
import { EditableText } from './EditableText';

interface VideoTheatreProps {
  videos: VideoMemory[];
  texts: GiftTexts;
  editMode: boolean;
  onUpdateText: <K extends keyof GiftTexts>(key: K, value: GiftTexts[K]) => void;
  onUploadMultipleVideos: (files: File[]) => Promise<void>;
  onReplaceVideo: (id: string, file: File) => Promise<void>;
  onUpdateVideoMeta: (id: string, title: string, description: string) => void;
  onRemoveVideo: (id: string) => void;
  onVideoPlaybackState: (playing: boolean) => void;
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

function formatDuration(sec?: number): string {
  if (!sec || !Number.isFinite(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

interface VideoCardProps {
  video: VideoMemory;
  editMode: boolean;
  onWatch: () => void;
  onReplace: (file: File) => Promise<void>;
  onUpdateMeta: (title: string, description: string) => void;
  onRemove: () => void;
}

function VideoCard({
  video,
  editMode,
  onWatch,
  onReplace,
  onUpdateMeta,
  onRemove,
}: VideoCardProps) {
  const posterUrl = useMediaUrl(video.posterBlob, video.posterUrl);
  const videoPreviewUrl = useMediaUrl(video.videoBlob, video.videoUrl);
  const hasVideo = Boolean(video.videoBlob || video.videoUrl);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [editing, setEditing] = useState(false);
  const [titleDraft, setTitleDraft] = useState(video.title);
  const [descDraft, setDescDraft] = useState(video.description);
  const [presetIdx, setPresetIdx] = useState(0);
  const [busy, setBusy] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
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

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6 }}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-[#e0a899]/30 bg-[#1a050f]/80 shadow-[0_24px_60px_rgba(0,0,0,0.48)] backdrop-blur-xl"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={handleFile}
      />

      {/* Thumbnail / Empty theatre frame */}
      <div className="relative aspect-video w-full overflow-hidden bg-[radial-gradient(circle_at_center,#461026_0%,#15040b_100%)]">
        {hasVideo ? (
          <>
            {videoPreviewUrl ? (
              <video
                src={`${videoPreviewUrl}#t=0.8`}
                poster={posterUrl ?? undefined}
                preload="metadata"
                muted
                playsInline
                className="pointer-events-none h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />
            ) : posterUrl ? (
              <img
                src={posterUrl}
                alt={video.title}
                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#3a0d22] to-[#1a050f]">
                <Film className="h-12 w-12 text-[#f8bbd0]/40" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#14030b]/80 via-[#14030b]/20 to-transparent" />

            <button
              type="button"
              onClick={onWatch}
              aria-label={`Play ${video.title}`}
              className="absolute inset-0 flex items-center justify-center"
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[#fff0e6]/50 bg-[#d84c7a]/90 text-white shadow-[0_0_32px_rgba(244,143,177,0.7)] transition duration-300 group-hover:scale-110">
                <Play className="ml-1 h-7 w-7 fill-current" />
              </span>
            </button>

            {video.durationSeconds !== undefined && (
              <span className="absolute right-3 bottom-3 rounded-full bg-black/70 px-2.5 py-0.5 text-xs font-medium text-[#fff8f2]">
                {formatDuration(video.durationSeconds)}
              </span>
            )}
          </>
        ) : (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex h-full w-full flex-col items-center justify-center px-6 text-center transition hover:bg-white/5"
          >
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full border border-[#e0a899]/40 bg-[#f48fb1]/15 text-[#f8bbd0] transition group-hover:scale-110">
              {busy ? <RefreshCw className="h-6 w-6 animate-spin" /> : <Film className="h-6 w-6" />}
            </div>
            <p className="font-serif-romantic text-xl text-[#fff8f2]">
              Ready for your special video
            </p>
            <p className="mt-1 text-xs text-[#fce4ec]/70">
              Upload a video clip from your computer
            </p>
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#f48fb1] to-[#e0a899] px-4 py-1.5 text-xs font-semibold text-[#290714]">
              <Upload className="h-3.5 w-3.5" />
              Upload Video
            </span>
          </button>
        )}

        {(hasVideo || editMode) && (
          <div
            className={`absolute top-3 right-3 flex items-center gap-1.5 transition ${
              editMode ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}
          >
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title={hasVideo ? 'Replace video' : 'Upload video'}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur-md hover:bg-[#d84c7a]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} />
            </button>
            {(hasVideo || !video.isDefaultSlot) && (
              <button
                type="button"
                onClick={onRemove}
                title={video.isDefaultSlot ? 'Clear video' : 'Delete video'}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-[#ffb3c6] backdrop-blur-md hover:bg-red-600 hover:text-white"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Video Metadata */}
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        {editing ? (
          <div className="space-y-3">
            <input
              type="text"
              value={titleDraft}
              onChange={(e) => setTitleDraft(e.target.value)}
              placeholder="Video title"
              className="w-full rounded-xl border border-[#e0a899]/40 bg-black/40 px-3 py-2 text-sm text-white focus:border-[#f8bbd0] focus:outline-none"
            />
            <textarea
              value={descDraft}
              onChange={(e) => setDescDraft(e.target.value)}
              rows={2}
              placeholder="Emotional description..."
              className="w-full rounded-xl border border-[#e0a899]/40 bg-black/40 px-3 py-2 text-sm text-white focus:border-[#f8bbd0] focus:outline-none"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  const next = ROMANTIC_VIDEO_PRESETS[presetIdx % ROMANTIC_VIDEO_PRESETS.length];
                  setTitleDraft(next.title);
                  setDescDraft(next.description);
                  setPresetIdx((prev) => prev + 1);
                }}
                className="inline-flex items-center gap-1 rounded-full border border-[#f8bbd0]/35 bg-[#f48fb1]/15 px-3 py-1 text-xs font-medium text-[#f8bbd0] transition hover:bg-[#f48fb1]/25"
              >
                <Sparkles className="h-3 w-3" />
                Suggest Romantic Line
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTitleDraft(video.title);
                    setDescDraft(video.description);
                    setEditing(false);
                  }}
                  className="rounded-full border border-white/20 px-3 py-1 text-xs text-white/80"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateMeta(
                      titleDraft.trim() || video.title,
                      descDraft.trim() || video.description
                    );
                    setEditing(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-[#f48fb1] px-3.5 py-1 text-xs font-semibold text-[#290714]"
                >
                  <Check className="h-3.5 w-3.5" />
                  Save
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-serif-romantic text-2xl font-semibold text-[#fff8f2]">
                {video.title}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setTitleDraft(video.title);
                  setDescDraft(video.description);
                  setEditing(true);
                }}
                aria-label="Edit video title and description"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#f8bbd0] transition hover:bg-white/15"
              >
                <Pencil className="h-3 w-3" />
              </button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#fce4ec]/80">{video.description}</p>
          </div>
        )}
      </div>
    </motion.article>
  );
}

interface CinemaPlayerModalProps {
  video: VideoMemory | null;
  onClose: () => void;
  onPlaybackChange: (playing: boolean) => void;
}

function CinemaPlayerModal({ video, onClose, onPlaybackChange }: CinemaPlayerModalProps) {
  const videoUrl = useMediaUrl(video?.videoBlob ?? null, video?.videoUrl);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    if (!video) {
      onPlaybackChange(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      onPlaybackChange(false);
    };
  }, [video, onClose, onPlaybackChange]);

  if (!video || !videoUrl) return null;

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      void el.play();
    } else {
      el.pause();
    }
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setIsMuted(el.muted);
  };

  const handleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (el.requestFullscreen) {
      void el.requestFullscreen();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/90 p-4 backdrop-blur-xl sm:p-8"
    >
      <motion.div
        ref={containerRef}
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.94, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-[#e0a899]/40 bg-[#14040c] shadow-[0_30px_90px_rgba(0,0,0,0.85)]"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div>
            <h3 className="font-serif-romantic text-2xl font-semibold text-[#fff8f2]">
              {video.title}
            </h3>
            <p className="text-xs text-[#fce4ec]/70">{video.description}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video player"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative bg-black">
          <video
            ref={videoRef}
            src={videoUrl}
            autoPlay
            playsInline
            onClick={togglePlay}
            onPlay={() => {
              setIsPlaying(true);
              onPlaybackChange(true);
            }}
            onPause={() => {
              setIsPlaying(false);
              onPlaybackChange(false);
            }}
            onEnded={() => {
              setIsPlaying(false);
              onPlaybackChange(false);
            }}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            className="max-h-[68vh] w-full cursor-pointer object-contain"
          />
        </div>

        {/* Custom Romantic Controls */}
        <div className="flex flex-col gap-2 bg-[#1a0510] px-5 py-3.5">
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={currentTime}
            onChange={(e) => {
              const t = Number(e.target.value);
              if (videoRef.current) videoRef.current.currentTime = t;
              setCurrentTime(t);
            }}
            aria-label="Seek video"
            className="h-1.5 w-full cursor-pointer accent-[#f48fb1]"
          />

          <div className="flex items-center justify-between text-xs text-[#fce4ec]">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={togglePlay}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f48fb1] text-[#290714] transition hover:brightness-105"
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={toggleMute}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                aria-label={isMuted ? 'Unmute video' : 'Mute video'}
              >
                {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>

              <span className="tabular-nums text-white/80">
                {formatDuration(currentTime)} / {formatDuration(duration)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleFullscreen}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs text-white hover:bg-white/20"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span>Fullscreen</span>
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function VideoTheatre({
  videos,
  texts,
  editMode,
  onUpdateText,
  onUploadMultipleVideos,
  onReplaceVideo,
  onUpdateVideoMeta,
  onRemoveVideo,
  onVideoPlaybackState,
}: VideoTheatreProps) {
  const multiVideoRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);

  const activeVideo = useMemo(
    () => videos.find((v) => v.id === activeVideoId) ?? null,
    [videos, activeVideoId]
  );

  const handleMultipleVideos = async (files: FileList | null) => {
    if (!files) return;
    const list = Array.from(files).filter((f) => f.type.startsWith('video/'));
    if (list.length === 0) return;
    setIsUploading(true);
    try {
      await onUploadMultipleVideos(list);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <section
      id="videos"
      className="relative overflow-hidden bg-[radial-gradient(circle_at_50%_0%,rgba(244,143,177,0.16),transparent_48%),linear-gradient(180deg,#2a0817_0%,#19040e_50%,#240715_100%)] px-5 py-24 sm:px-8"
    >
      <div className="relative z-30 mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#e0a899]/35 bg-white/5 px-4 py-1 text-xs tracking-[0.25em] text-[#e0a899] uppercase">
            <Film className="h-3.5 w-3.5" />
            Our Little Movie Theatre
          </span>
          <h2 className="font-serif-romantic text-rose-gold-gradient mt-4 text-3xl font-semibold sm:text-5xl">
            <EditableText
              value={texts.videosHeading}
              onSave={(val) => onUpdateText('videosHeading', val)}
              editMode={editMode}
              as="span"
            />
          </h2>
          <p className="mt-4 text-sm text-[#fce4ec]/80 sm:text-base">
            <EditableText
              value={texts.videosSubheading}
              onSave={(val) => onUpdateText('videosSubheading', val)}
              editMode={editMode}
              as="span"
            />
          </p>
        </motion.div>

        {/* Upload Multiple Videos Bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-3xl border border-[#e0a899]/30 bg-white/5 p-5 backdrop-blur-md sm:flex-row sm:px-7">
          <div className="text-center sm:text-left">
            <p className="font-serif-romantic text-xl text-[#fff8f2]">
              Add Videos to Our Theatre
            </p>
            <p className="text-xs text-[#fce4ec]/75 sm:text-sm">
              Select one or more videos from your computer — saved persistently with automatic thumbnail previews.
            </p>
          </div>
          <input
            ref={multiVideoRef}
            type="file"
            accept="video/*"
            multiple
            className="hidden"
            onChange={(e) => {
              void handleMultipleVideos(e.target.files);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            disabled={isUploading}
            onClick={() => multiVideoRef.current?.click()}
            className="btn-shimmer inline-flex shrink-0 items-center gap-2 rounded-full bg-gradient-to-r from-[#e0a899] to-[#f48fb1] px-6 py-3 text-sm font-semibold text-[#290714] shadow-lg transition hover:brightness-105 disabled:opacity-60"
          >
            <Upload className="h-4 w-4" />
            <span>{isUploading ? 'Processing Videos...' : 'Upload Videos'}</span>
          </button>
        </div>

        {/* Video Cards */}
        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
          {videos.map((video) => (
            <VideoCard
              key={video.id}
              video={video}
              editMode={editMode}
              onWatch={() => setActiveVideoId(video.id)}
              onReplace={(file) => onReplaceVideo(video.id, file)}
              onUpdateMeta={(title, desc) => onUpdateVideoMeta(video.id, title, desc)}
              onRemove={() => onRemoveVideo(video.id)}
            />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {activeVideo && (
          <CinemaPlayerModal
            video={activeVideo}
            onClose={() => setActiveVideoId(null)}
            onPlaybackChange={onVideoPlaybackState}
          />
        )}
      </AnimatePresence>
    </section>
  );
}

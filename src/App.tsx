import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, FolderSync, Sparkles } from 'lucide-react';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { BackToTop } from './components/BackToTop';
import { DreamsSection } from './components/DreamsSection';
import { FinalSurpriseSection } from './components/FinalSurpriseSection';
import { FirstLoveMessage } from './components/FirstLoveMessage';
import { LoveLetterSection } from './components/LoveLetterSection';
import { Navbar } from './components/Navbar';
import { OpeningScreen } from './components/OpeningScreen';
import { PhotoGallery } from './components/PhotoGallery';
import { ReasonsSection } from './components/ReasonsSection';
import { RomanticLoader } from './components/RomanticLoader';
import { VideoTheatre } from './components/VideoTheatre';
import {
  DEFAULT_DREAMS,
  DEFAULT_PHOTO_SLOTS,
  DEFAULT_REASONS,
  DEFAULT_TEXTS,
  DEFAULT_VIDEO_SLOTS,
  EXTRA_REASONS_POOL,
  ROMANTIC_VIDEO_PRESETS,
} from './data/defaults';
import type {
  CustomAudioData,
  DreamItem,
  GiftTexts,
  LoveReason,
  PhotoMemory,
  VideoMemory,
} from './types/gift';
import { musicEngine } from './utils/musicEngine';
import {
  isLocalSyncAvailable,
  loadGiftState,
  optimizePhotoFile,
  processVideoFile,
  removeDream,
  removePhotoMemory,
  removeReason,
  removeVideoMemory,
  saveCustomAudio,
  saveDream,
  savePhotoMemory,
  saveReason,
  saveTexts,
  saveVideoMemory,
  syncGiftToProject,
} from './utils/storage';

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function App() {
  const [loading, setLoading] = useState(true);
  const [openedSurprise, setOpenedSurprise] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const [texts, setTexts] = useState<GiftTexts>(DEFAULT_TEXTS);
  const [photos, setPhotos] = useState<PhotoMemory[]>(DEFAULT_PHOTO_SLOTS);
  const [videos, setVideos] = useState<VideoMemory[]>(DEFAULT_VIDEO_SLOTS);
  const [reasons, setReasons] = useState<LoveReason[]>(DEFAULT_REASONS);
  const [dreams, setDreams] = useState<DreamItem[]>(DEFAULT_DREAMS);
  const [customAudio, setCustomAudio] = useState<CustomAudioData | null>(null);

  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [burstKey, setBurstKey] = useState(0);
  const [canSyncToProject, setCanSyncToProject] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    let active = true;
    const minDelay = new Promise<void>((resolve) => window.setTimeout(resolve, 900));
    Promise.all([loadGiftState(), isLocalSyncAvailable(), minDelay]).then(
      ([state, syncOk]) => {
        if (!active) return;
        setTexts(state.texts);
        setPhotos(state.photos);
        setVideos(state.videos);
        setReasons(state.reasons);
        setDreams(state.dreams);
        setCustomAudio(state.customAudio);
        setCanSyncToProject(syncOk);
        if (state.customAudio) {
          musicEngine.setCustomAudio(state.customAudio.blob ?? state.customAudio.url ?? null);
        }
        setLoading(false);
      }
    );
    return () => {
      active = false;
    };
  }, []);

  const triggerBurst = useCallback(() => {
    setBurstKey((prev) => prev + 1);
  }, []);

  const handleOpenSurprise = () => {
    musicEngine.startFromInteraction();
    const state = musicEngine.getState();
    setIsMusicPlaying(state.isPlaying);
    setIsMuted(state.isMuted);
    triggerBurst();
    setOpenedSurprise(true);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleToggleMute = () => {
    const muted = musicEngine.toggleMute();
    const state = musicEngine.getState();
    setIsMusicPlaying(state.isPlaying);
    setIsMuted(muted);
  };

  const handleUploadCustomAudio = async (file: File) => {
    const data: CustomAudioData = { name: file.name, blob: file };
    setCustomAudio(data);
    musicEngine.setCustomAudio(file);
    await saveCustomAudio(data);
  };

  const handleClearCustomAudio = async () => {
    setCustomAudio(null);
    musicEngine.setCustomAudio(null);
    await saveCustomAudio(null);
  };

  const handleUpdateText = <K extends keyof GiftTexts>(key: K, value: GiftTexts[K]) => {
    setTexts((prev) => {
      const next = { ...prev, [key]: value };
      void saveTexts(next);
      return next;
    });
  };

  const handleUploadMultiplePhotos = async (files: File[]) => {
    const optimizedList = await Promise.all(
      files.map(async (file) => ({
        file,
        ...(await optimizePhotoFile(file)),
      }))
    );

    const updated = [...photos];
    const toPersist: PhotoMemory[] = [];
    let fileIdx = 0;

    // Fill empty slots first
    for (let i = 0; i < updated.length && fileIdx < optimizedList.length; i++) {
      if (updated[i].imageBlob === null && !updated[i].imageUrl) {
        const nextItem: PhotoMemory = {
          ...updated[i],
          imageBlob: optimizedList[fileIdx].imageBlob,
          thumbnailBlob: optimizedList[fileIdx].thumbnailBlob,
          imageUrl: undefined,
          thumbnailUrl: undefined,
          createdAt: Date.now(),
        };
        updated[i] = nextItem;
        toPersist.push(nextItem);
        fileIdx++;
      }
    }

    // Append unlimited additional photo cards
    let maxOrder = updated.reduce((acc, p) => Math.max(acc, p.order), -1);
    while (fileIdx < optimizedList.length) {
      maxOrder += 1;
      const newCard: PhotoMemory = {
        id: makeId('photo'),
        caption: 'Another precious memory I never want to forget. ❤️',
        dateLabel: `Memory #${updated.length + 1}`,
        imageBlob: optimizedList[fileIdx].imageBlob,
        thumbnailBlob: optimizedList[fileIdx].thumbnailBlob,
        isDefaultSlot: false,
        createdAt: Date.now() + fileIdx,
        order: maxOrder,
      };
      updated.push(newCard);
      toPersist.push(newCard);
      fileIdx++;
    }

    setPhotos(updated);
    await Promise.all(toPersist.map((item) => savePhotoMemory(item)));
    triggerBurst();
  };

  const handleReplacePhoto = async (id: string, file: File) => {
    const existing = photos.find((p) => p.id === id);
    if (!existing) return;
    const { imageBlob, thumbnailBlob } = await optimizePhotoFile(file);
    const updatedItem: PhotoMemory = {
      ...existing,
      imageBlob,
      thumbnailBlob,
      imageUrl: undefined,
      thumbnailUrl: undefined,
      createdAt: Date.now(),
    };
    setPhotos((prev) => prev.map((p) => (p.id === id ? updatedItem : p)));
    await savePhotoMemory(updatedItem);
  };

  const handleUpdateCaption = (id: string, caption: string) => {
    const existing = photos.find((p) => p.id === id);
    if (!existing) return;
    const updatedItem: PhotoMemory = { ...existing, caption };
    setPhotos((prev) => prev.map((p) => (p.id === id ? updatedItem : p)));
    void savePhotoMemory(updatedItem);
  };

  const handleRemovePhoto = (id: string) => {
    const existing = photos.find((p) => p.id === id);
    if (!existing) return;

    if (existing.isDefaultSlot) {
      const cleared: PhotoMemory = {
        ...existing,
        imageBlob: null,
        thumbnailBlob: null,
        imageUrl: undefined,
        thumbnailUrl: undefined,
      };
      setPhotos((prev) => prev.map((p) => (p.id === id ? cleared : p)));
      void savePhotoMemory(cleared);
    } else {
      setPhotos((prev) => prev.filter((p) => p.id !== id));
      void removePhotoMemory(id);
    }
  };

  const handleUploadMultipleVideos = async (files: File[]) => {
    const processed = await Promise.all(
      files.map(async (file) => ({
        file,
        ...(await processVideoFile(file)),
      }))
    );

    const updated = [...videos];
    const toPersist: VideoMemory[] = [];
    let idx = 0;

    for (let i = 0; i < updated.length && idx < processed.length; i++) {
      if (updated[i].videoBlob === null && !updated[i].videoUrl) {
        const cleanTitle = processed[idx].file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
        const nextItem: VideoMemory = {
          ...updated[i],
          title: updated[i].title || cleanTitle || 'Our Memory',
          videoBlob: processed[idx].file,
          posterBlob: processed[idx].posterBlob,
          videoUrl: undefined,
          posterUrl: undefined,
          durationSeconds: processed[idx].durationSeconds,
          createdAt: Date.now(),
        };
        updated[i] = nextItem;
        toPersist.push(nextItem);
        idx++;
      }
    }

    let maxOrder = updated.reduce((acc, v) => Math.max(acc, v.order), -1);
    const usedTitles = new Set(updated.map((v) => v.title));
    while (idx < processed.length) {
      maxOrder += 1;
      const preset =
        ROMANTIC_VIDEO_PRESETS.find((p) => !usedTitles.has(p.title)) ||
        ROMANTIC_VIDEO_PRESETS[updated.length % ROMANTIC_VIDEO_PRESETS.length];
      usedTitles.add(preset.title);
      const newVideo: VideoMemory = {
        id: makeId('video'),
        title: preset.title,
        description: preset.description,
        videoBlob: processed[idx].file,
        posterBlob: processed[idx].posterBlob,
        durationSeconds: processed[idx].durationSeconds,
        isDefaultSlot: false,
        createdAt: Date.now() + idx,
        order: maxOrder,
      };
      updated.push(newVideo);
      toPersist.push(newVideo);
      idx++;
    }

    setVideos(updated);
    await Promise.all(toPersist.map((v) => saveVideoMemory(v)));
    triggerBurst();
  };

  const handleReplaceVideo = async (id: string, file: File) => {
    const existing = videos.find((v) => v.id === id);
    if (!existing) return;
    const { posterBlob, durationSeconds } = await processVideoFile(file);
    const updatedItem: VideoMemory = {
      ...existing,
      videoBlob: file,
      posterBlob,
      videoUrl: undefined,
      posterUrl: undefined,
      durationSeconds,
      createdAt: Date.now(),
    };
    setVideos((prev) => prev.map((v) => (v.id === id ? updatedItem : v)));
    await saveVideoMemory(updatedItem);
  };

  const handleUpdateVideoMeta = (id: string, title: string, description: string) => {
    const existing = videos.find((v) => v.id === id);
    if (!existing) return;
    const updatedItem: VideoMemory = { ...existing, title, description };
    setVideos((prev) => prev.map((v) => (v.id === id ? updatedItem : v)));
    void saveVideoMemory(updatedItem);
  };

  const handleRemoveVideo = (id: string) => {
    const existing = videos.find((v) => v.id === id);
    if (!existing) return;

    if (existing.isDefaultSlot) {
      const cleared: VideoMemory = {
        ...existing,
        videoBlob: null,
        posterBlob: null,
        videoUrl: undefined,
        posterUrl: undefined,
        durationSeconds: undefined,
      };
      setVideos((prev) => prev.map((v) => (v.id === id ? cleared : v)));
      void saveVideoMemory(cleared);
    } else {
      setVideos((prev) => prev.filter((v) => v.id !== id));
      void removeVideoMemory(id);
    }
  };

  const handleRevealAnotherReason = () => {
    const existingSet = new Set(reasons.map((r) => r.text));
    const unseen = EXTRA_REASONS_POOL.find((text) => !existingSet.has(text));
    const chosenText =
      unseen ||
      EXTRA_REASONS_POOL[reasons.length % EXTRA_REASONS_POOL.length];

    const maxOrder = reasons.reduce((acc, r) => Math.max(acc, r.order), -1);
    const created: LoveReason = {
      id: makeId('reason'),
      text: chosenText,
      isCustom: false,
      order: maxOrder + 1,
    };

    setReasons((prev) => [...prev, created]);
    void saveReason(created);
    triggerBurst();
  };

  const handleAddCustomReason = (text: string) => {
    const maxOrder = reasons.reduce((acc, r) => Math.max(acc, r.order), -1);
    const created: LoveReason = {
      id: makeId('reason'),
      text,
      isCustom: true,
      order: maxOrder + 1,
    };
    setReasons((prev) => [...prev, created]);
    void saveReason(created);
    triggerBurst();
  };

  const handleUpdateReason = (id: string, text: string) => {
    const existing = reasons.find((r) => r.id === id);
    if (!existing) return;
    const updatedItem: LoveReason = { ...existing, text };
    setReasons((prev) => prev.map((r) => (r.id === id ? updatedItem : r)));
    void saveReason(updatedItem);
  };

  const handleDeleteReason = (id: string) => {
    setReasons((prev) => prev.filter((r) => r.id !== id));
    void removeReason(id);
  };

  const handleToggleDreamWish = (id: string) => {
    const existing = dreams.find((d) => d.id === id);
    if (!existing) return;
    const updatedItem: DreamItem = { ...existing, wished: !existing.wished };
    setDreams((prev) => prev.map((d) => (d.id === id ? updatedItem : d)));
    void saveDream(updatedItem);
    if (updatedItem.wished) triggerBurst();
  };

  const handleUpdateDream = (id: string, title: string, note: string) => {
    const existing = dreams.find((d) => d.id === id);
    if (!existing) return;
    const updatedItem: DreamItem = { ...existing, title, note };
    setDreams((prev) => prev.map((d) => (d.id === id ? updatedItem : d)));
    void saveDream(updatedItem);
  };

  const handleAddDream = (title: string, note: string) => {
    const maxOrder = dreams.reduce((acc, d) => Math.max(acc, d.order), -1);
    const created: DreamItem = {
      id: makeId('dream'),
      title,
      note,
      icon: 'sparkles',
      wished: false,
      order: maxOrder + 1,
    };
    setDreams((prev) => [...prev, created]);
    void saveDream(created);
  };

  const handleDeleteDream = (id: string) => {
    setDreams((prev) => prev.filter((d) => d.id !== id));
    void removeDream(id);
  };

  const handleSyncToProject = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    try {
      await syncGiftToProject(
        { texts, photos, videos, reasons, dreams, customAudio },
        (msg) => setSyncStatus(msg)
      );
      setSyncStatus('Saved to public/gift-bundle/! Ready for GitHub.');
      triggerBurst();
    } catch (err) {
      setSyncStatus(err instanceof Error ? err.message : 'Sync failed.');
    } finally {
      setIsSyncing(false);
    }
  };

  const hasLocalMediaBlobs =
    photos.some((p) => p.imageBlob !== null) ||
    videos.some((v) => v.videoBlob !== null) ||
    Boolean(customAudio?.blob);

  return (
    <div className="relative min-h-screen bg-[#19060f] text-[#fff8f2]">
      <AnimatePresence>{loading && <RomanticLoader />}</AnimatePresence>

      <AmbientBackdrop burstKey={burstKey} intensivePetals={!openedSurprise} />

      <Navbar
        visible={openedSurprise}
        isMuted={isMuted}
        isMusicPlaying={isMusicPlaying}
        onToggleMute={handleToggleMute}
        editMode={editMode}
        onToggleEditMode={() => setEditMode((prev) => !prev)}
        onReplayOpening={() => {
          setOpenedSurprise(false);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        customAudio={customAudio}
        onUploadCustomAudio={handleUploadCustomAudio}
        onClearCustomAudio={handleClearCustomAudio}
      />

      {/* Customize Banner when Edit Mode is active */}
      <AnimatePresence>
        {openedSurprise && editMode && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-20 right-4 left-4 z-40 mx-auto flex max-w-2xl flex-wrap items-center justify-center gap-3 rounded-3xl border border-[#f8bbd0]/45 bg-[#3b0c20]/95 px-5 py-2.5 text-center text-xs text-[#fce4ec] shadow-xl backdrop-blur-md"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#f8bbd0]" />
              <span>
                {syncStatus ||
                  'Customize Mode: Tap any text, caption, letter, or media card to personalize.'}
              </span>
            </div>
            {canSyncToProject && (
              <button
                type="button"
                disabled={isSyncing}
                onClick={handleSyncToProject}
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#f48fb1] to-[#e0a899] px-3.5 py-1.5 text-xs font-semibold text-[#290714] shadow transition hover:brightness-105 disabled:opacity-60"
              >
                {syncStatus?.startsWith('Saved') ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <FolderSync className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                )}
                <span>{isSyncing ? 'Saving...' : 'Save Media to Project'}</span>
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {!openedSurprise ? (
          <OpeningScreen
            key="opening-screen"
            texts={texts}
            editMode={editMode}
            onUpdateText={handleUpdateText}
            onOpenSurprise={handleOpenSurprise}
          />
        ) : (
          <motion.main
            key="main-story"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            <FirstLoveMessage
              texts={texts}
              editMode={editMode}
              onUpdateText={handleUpdateText}
            />

            <PhotoGallery
              photos={photos}
              texts={texts}
              editMode={editMode}
              onUpdateText={handleUpdateText}
              onUploadMultiplePhotos={handleUploadMultiplePhotos}
              onReplacePhoto={handleReplacePhoto}
              onUpdateCaption={handleUpdateCaption}
              onRemovePhoto={handleRemovePhoto}
            />

            <VideoTheatre
              videos={videos}
              texts={texts}
              editMode={editMode}
              onUpdateText={handleUpdateText}
              onUploadMultipleVideos={handleUploadMultipleVideos}
              onReplaceVideo={handleReplaceVideo}
              onUpdateVideoMeta={handleUpdateVideoMeta}
              onRemoveVideo={handleRemoveVideo}
              onVideoPlaybackState={(playing) => musicEngine.setDucked(playing)}
            />

            <ReasonsSection
              reasons={reasons}
              texts={texts}
              editMode={editMode}
              onUpdateText={handleUpdateText}
              onRevealAnotherReason={handleRevealAnotherReason}
              onAddCustomReason={handleAddCustomReason}
              onUpdateReason={handleUpdateReason}
              onDeleteReason={handleDeleteReason}
            />

            <LoveLetterSection
              texts={texts}
              editMode={editMode}
              onUpdateText={handleUpdateText}
            />

            <DreamsSection
              dreams={dreams}
              texts={texts}
              editMode={editMode}
              onUpdateText={handleUpdateText}
              onToggleDreamWish={handleToggleDreamWish}
              onUpdateDream={handleUpdateDream}
              onAddDream={handleAddDream}
              onDeleteDream={handleDeleteDream}
            />

            <FinalSurpriseSection
              texts={texts}
              editMode={editMode}
              onUpdateText={handleUpdateText}
              onTriggerBurst={triggerBurst}
            />
          </motion.main>
        )}
      </AnimatePresence>

      {openedSurprise && <BackToTop />}

      {/* Local Dev Helper Pill (only appears in npm run dev when local browser media can be synced to public/gift-bundle/) */}
      <AnimatePresence>
        {openedSurprise && canSyncToProject && !editMode && (hasLocalMediaBlobs || syncStatus) && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-5 left-5 z-40 flex max-w-sm items-center gap-2.5 rounded-full border border-[#f8bbd0]/45 bg-[#2a0817]/90 px-4 py-2 text-xs text-[#fce4ec] shadow-[0_12px_36px_rgba(0,0,0,0.5)] backdrop-blur-xl"
          >
            {syncStatus && <span className="truncate max-w-[190px]">{syncStatus}</span>}
            <button
              type="button"
              disabled={isSyncing}
              onClick={handleSyncToProject}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#f48fb1] to-[#e0a899] px-3.5 py-1.5 text-xs font-semibold text-[#290714] shadow transition hover:brightness-105 disabled:opacity-60"
            >
              {syncStatus?.startsWith('Saved') ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <FolderSync className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              )}
              <span>{isSyncing ? 'Saving...' : 'Save Media to Project'}</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;

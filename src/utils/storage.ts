import {
  DEFAULT_DREAMS,
  DEFAULT_PHOTO_SLOTS,
  DEFAULT_REASONS,
  DEFAULT_TEXTS,
  DEFAULT_VIDEO_SLOTS,
  looksLikeRawVideoFilename,
  ROMANTIC_VIDEO_PRESETS,
} from '../data/defaults';
import type {
  BundledGiftManifest,
  CustomAudioData,
  DreamItem,
  GiftTexts,
  LoveReason,
  PhotoMemory,
  VideoMemory,
} from '../types/gift';

const DB_NAME = 'little_world_for_you_db';
const DB_VERSION = 1;

const STORES = {
  META: 'meta',
  PHOTOS: 'photos',
  VIDEOS: 'videos',
  REASONS: 'reasons',
  DREAMS: 'dreams',
} as const;

let dbPromise: Promise<IDBDatabase> | null = null;

function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORES.META)) {
        db.createObjectStore(STORES.META);
      }
      if (!db.objectStoreNames.contains(STORES.PHOTOS)) {
        db.createObjectStore(STORES.PHOTOS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.VIDEOS)) {
        db.createObjectStore(STORES.VIDEOS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.REASONS)) {
        db.createObjectStore(STORES.REASONS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.DREAMS)) {
        db.createObjectStore(STORES.DREAMS, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

  return dbPromise;
}

async function getAllFromStore<T>(storeName: string): Promise<T[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result as T[]) || []);
    req.onerror = () => reject(req.error);
  });
}

async function putInStore<T>(storeName: string, value: T, key?: IDBValidKey): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = key !== undefined ? store.put(value, key) : store.put(value);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

async function deleteFromStore(storeName: string, key: IDBValidKey): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.delete(key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

async function getMeta<T>(key: string): Promise<T | undefined> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.META, 'readonly');
    const store = tx.objectStore(STORES.META);
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => reject(req.error);
  });
}

export interface LoadedGiftState {
  texts: GiftTexts;
  photos: PhotoMemory[];
  videos: VideoMemory[];
  reasons: LoveReason[];
  dreams: DreamItem[];
  customAudio: CustomAudioData | null;
}

async function fetchBundledManifest(): Promise<BundledGiftManifest | null> {
  try {
    const res = await fetch('/gift-bundle/manifest.json', { cache: 'no-store' });
    if (!res.ok) return null;
    return (await res.json()) as BundledGiftManifest;
  } catch {
    return null;
  }
}

export async function isLocalSyncAvailable(): Promise<boolean> {
  try {
    const res = await fetch('/__gift-sync/ping', { cache: 'no-store' });
    return res.ok;
  } catch {
    return false;
  }
}

function extensionFromMime(mime: string, fallback: string): string {
  if (mime.includes('webp')) return 'webp';
  if (mime.includes('png')) return 'png';
  if (mime.includes('jpeg') || mime.includes('jpg')) return 'jpg';
  if (mime.includes('mp4')) return 'mp4';
  if (mime.includes('webm')) return 'webm';
  if (mime.includes('quicktime')) return 'mov';
  if (mime.includes('mpeg') || mime.includes('mp3')) return 'mp3';
  if (mime.includes('wav')) return 'wav';
  if (mime.includes('ogg')) return 'ogg';
  return fallback;
}

async function resolveBlobForUpload(
  blob: Blob | null | undefined,
  url?: string
): Promise<Blob | null> {
  if (blob) return blob;
  if (!url) return null;
  const res = await fetch(url);
  if (!res.ok) return null;
  return await res.blob();
}

async function uploadBundleFile(name: string, blob: Blob): Promise<string> {
  const res = await fetch(`/__gift-sync/file?name=${encodeURIComponent(name)}`, {
    method: 'POST',
    body: blob,
  });
  if (!res.ok) {
    throw new Error(`Failed to save ${name}`);
  }
  const data = (await res.json()) as { url: string };
  return data.url;
}

export async function syncGiftToProject(
  state: LoadedGiftState,
  onProgress?: (status: string) => void
): Promise<number> {
  onProgress?.('Preparing project bundle folder...');
  const resetRes = await fetch('/__gift-sync/reset', { method: 'POST' });
  if (!resetRes.ok) {
    throw new Error('Local project sync is only available while running npm run dev.');
  }

  const bundledPhotos: BundledGiftManifest['photos'] = [];
  for (let i = 0; i < state.photos.length; i++) {
    const p = state.photos[i];
    const { imageBlob, thumbnailBlob, ...rest } = p;
    const resolvedImage = await resolveBlobForUpload(imageBlob, p.imageUrl);
    if (!resolvedImage) {
      bundledPhotos.push({ ...rest, imageUrl: undefined, thumbnailUrl: undefined });
      continue;
    }

    onProgress?.(`Saving photo ${i + 1} of ${state.photos.length}...`);
    const ext = extensionFromMime(resolvedImage.type, 'jpg');
    const imageUrl = await uploadBundleFile(`photo-${i + 1}.${ext}`, resolvedImage);

    let thumbnailUrl: string | undefined = imageUrl;
    const resolvedThumb = await resolveBlobForUpload(thumbnailBlob, p.thumbnailUrl);
    if (resolvedThumb) {
      const thumbExt = extensionFromMime(resolvedThumb.type, ext);
      thumbnailUrl = await uploadBundleFile(`photo-${i + 1}-thumb.${thumbExt}`, resolvedThumb);
    }

    bundledPhotos.push({ ...rest, imageUrl, thumbnailUrl });
  }

  const bundledVideos: BundledGiftManifest['videos'] = [];
  for (let i = 0; i < state.videos.length; i++) {
    const v = state.videos[i];
    const { videoBlob, posterBlob, ...rest } = v;
    const resolvedVideo = await resolveBlobForUpload(videoBlob, v.videoUrl);
    if (!resolvedVideo) {
      bundledVideos.push({ ...rest, videoUrl: undefined, posterUrl: undefined });
      continue;
    }

    onProgress?.(`Saving video ${i + 1} of ${state.videos.length}...`);
    const ext = extensionFromMime(resolvedVideo.type, 'mp4');
    const videoUrl = await uploadBundleFile(`video-${i + 1}.${ext}`, resolvedVideo);

    let posterUrl: string | undefined;
    const resolvedPoster = await resolveBlobForUpload(posterBlob, v.posterUrl);
    if (resolvedPoster) {
      posterUrl = await uploadBundleFile(`video-${i + 1}-poster.jpg`, resolvedPoster);
    }

    bundledVideos.push({ ...rest, videoUrl, posterUrl });
  }

  let bundledAudio: BundledGiftManifest['customAudio'] = null;
  if (state.customAudio) {
    const resolvedAudio = await resolveBlobForUpload(
      state.customAudio.blob,
      state.customAudio.url
    );
    if (resolvedAudio) {
      onProgress?.('Saving custom background song...');
      const ext = extensionFromMime(resolvedAudio.type, 'mp3');
      const url = await uploadBundleFile(`custom-audio.${ext}`, resolvedAudio);
      bundledAudio = { name: state.customAudio.name, url };
    }
  }

  const bundleVersion = Date.now();
  const manifest: BundledGiftManifest = {
    bundleVersion,
    texts: state.texts,
    photos: bundledPhotos,
    videos: bundledVideos,
    reasons: state.reasons,
    dreams: state.dreams,
    customAudio: bundledAudio,
  };

  onProgress?.('Writing gift manifest...');
  const manifestRes = await fetch('/__gift-sync/manifest', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(manifest, null, 2),
  });
  if (!manifestRes.ok) {
    throw new Error('Failed to write manifest.json');
  }

  await putInStore(STORES.META, bundleVersion, 'syncedBundleVersion');
  return bundleVersion;
}

export async function loadGiftState(): Promise<LoadedGiftState> {
  try {
    const [initialized, manifest] = await Promise.all([
      getMeta<boolean>('initialized_v1'),
      fetchBundledManifest(),
    ]);

    if (!initialized) {
      if (manifest) {
        const seededPhotos: PhotoMemory[] = manifest.photos.map((p) => ({
          ...p,
          imageBlob: null,
          thumbnailBlob: null,
        }));
        const seededVideos: VideoMemory[] = manifest.videos.map((v) => ({
          ...v,
          videoBlob: null,
          posterBlob: null,
        }));
        const seededAudio: CustomAudioData | null = manifest.customAudio
          ? { name: manifest.customAudio.name, url: manifest.customAudio.url }
          : null;

        await Promise.all([
          putInStore(STORES.META, manifest.texts, 'texts'),
          ...seededPhotos.map((p) => putInStore(STORES.PHOTOS, p)),
          ...seededVideos.map((v) => putInStore(STORES.VIDEOS, v)),
          ...manifest.reasons.map((r) => putInStore(STORES.REASONS, r)),
          ...manifest.dreams.map((d) => putInStore(STORES.DREAMS, d)),
          ...(seededAudio ? [putInStore(STORES.META, seededAudio, 'customAudio')] : []),
          putInStore(STORES.META, manifest.bundleVersion, 'syncedBundleVersion'),
          putInStore(STORES.META, true, 'initialized_v1'),
        ]);

        return {
          texts: { ...DEFAULT_TEXTS, ...manifest.texts },
          photos: seededPhotos.sort((a, b) => a.order - b.order),
          videos: seededVideos.sort((a, b) => a.order - b.order),
          reasons: manifest.reasons.sort((a, b) => a.order - b.order),
          dreams: manifest.dreams.sort((a, b) => a.order - b.order),
          customAudio: seededAudio,
        };
      }

      await Promise.all([
        putInStore(STORES.META, DEFAULT_TEXTS, 'texts'),
        ...DEFAULT_PHOTO_SLOTS.map((p) => putInStore(STORES.PHOTOS, p)),
        ...DEFAULT_VIDEO_SLOTS.map((v) => putInStore(STORES.VIDEOS, v)),
        ...DEFAULT_REASONS.map((r) => putInStore(STORES.REASONS, r)),
        ...DEFAULT_DREAMS.map((d) => putInStore(STORES.DREAMS, d)),
        putInStore(STORES.META, true, 'initialized_v1'),
      ]);
      return {
        texts: DEFAULT_TEXTS,
        photos: DEFAULT_PHOTO_SLOTS,
        videos: DEFAULT_VIDEO_SLOTS,
        reasons: DEFAULT_REASONS,
        dreams: DEFAULT_DREAMS,
        customAudio: null,
      };
    }

    const [savedTexts, photos, videos, reasons, dreams, customAudio] = await Promise.all([
      getMeta<Partial<GiftTexts>>('texts'),
      getAllFromStore<PhotoMemory>(STORES.PHOTOS),
      getAllFromStore<VideoMemory>(STORES.VIDEOS),
      getAllFromStore<LoveReason>(STORES.REASONS),
      getAllFromStore<DreamItem>(STORES.DREAMS),
      getMeta<CustomAudioData | null>('customAudio'),
    ]);

    const sortedVideos = (videos.length > 0 ? videos : DEFAULT_VIDEO_SLOTS).sort(
      (a, b) => a.order - b.order
    );

    const usedTitles = new Set(sortedVideos.map((v) => v.title));
    const upgradedVideos: VideoMemory[] = [];
    const finalizedVideos = sortedVideos.map((v, idx) => {
      const needsRomanticUpgrade =
        looksLikeRawVideoFilename(v.title) ||
        v.description.trim() === 'A moment of happiness I want to keep forever. ❤️';
      if (!needsRomanticUpgrade) return v;

      const preset =
        ROMANTIC_VIDEO_PRESETS.find((p) => !usedTitles.has(p.title)) ||
        ROMANTIC_VIDEO_PRESETS[idx % ROMANTIC_VIDEO_PRESETS.length];
      usedTitles.add(preset.title);

      const upgraded: VideoMemory = {
        ...v,
        title: looksLikeRawVideoFilename(v.title) ? preset.title : v.title,
        description:
          v.description.trim() === 'A moment of happiness I want to keep forever. ❤️' ||
          looksLikeRawVideoFilename(v.title)
            ? preset.description
            : v.description,
      };
      upgradedVideos.push(upgraded);
      return upgraded;
    });

    if (upgradedVideos.length > 0) {
      void Promise.all(upgradedVideos.map((v) => putInStore(STORES.VIDEOS, v)));
    }

    return {
      texts: { ...DEFAULT_TEXTS, ...(savedTexts || {}) },
      photos: (photos.length > 0 ? photos : DEFAULT_PHOTO_SLOTS).sort((a, b) => a.order - b.order),
      videos: finalizedVideos,
      reasons: (reasons.length > 0 ? reasons : DEFAULT_REASONS).sort((a, b) => a.order - b.order),
      dreams: (dreams.length > 0 ? dreams : DEFAULT_DREAMS).sort((a, b) => a.order - b.order),
      customAudio: customAudio ?? null,
    };
  } catch (err) {
    console.warn('IndexedDB unavailable, using default in-memory state:', err);
    return {
      texts: DEFAULT_TEXTS,
      photos: DEFAULT_PHOTO_SLOTS,
      videos: DEFAULT_VIDEO_SLOTS,
      reasons: DEFAULT_REASONS,
      dreams: DEFAULT_DREAMS,
      customAudio: null,
    };
  }
}

export async function saveTexts(texts: GiftTexts): Promise<void> {
  await putInStore(STORES.META, texts, 'texts');
}

export async function savePhotoMemory(photo: PhotoMemory): Promise<void> {
  await putInStore(STORES.PHOTOS, photo);
}

export async function removePhotoMemory(id: string): Promise<void> {
  await deleteFromStore(STORES.PHOTOS, id);
}

export async function saveVideoMemory(video: VideoMemory): Promise<void> {
  await putInStore(STORES.VIDEOS, video);
}

export async function removeVideoMemory(id: string): Promise<void> {
  await deleteFromStore(STORES.VIDEOS, id);
}

export async function saveReason(reason: LoveReason): Promise<void> {
  await putInStore(STORES.REASONS, reason);
}

export async function removeReason(id: string): Promise<void> {
  await deleteFromStore(STORES.REASONS, id);
}

export async function saveDream(dream: DreamItem): Promise<void> {
  await putInStore(STORES.DREAMS, dream);
}

export async function removeDream(id: string): Promise<void> {
  await deleteFromStore(STORES.DREAMS, id);
}

export async function saveCustomAudio(audio: CustomAudioData | null): Promise<void> {
  if (audio === null) {
    await deleteFromStore(STORES.META, 'customAudio');
  } else {
    await putInStore(STORES.META, audio, 'customAudio');
  }
}

/**
 * Optimizes an uploaded photo into a crisp display Blob (max 1920px) and
 * a lightweight thumbnail Blob (max 720px) for buttery-smooth gallery loading.
 */
export async function optimizePhotoFile(file: File): Promise<{
  imageBlob: Blob;
  thumbnailBlob: Blob;
}> {
  const imageUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode image file'));
      el.src = imageUrl;
    });

    const renderResized = (maxDim: number, quality: number): Promise<Blob> =>
      new Promise((resolve) => {
        const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
        const width = Math.max(1, Math.round(img.naturalWidth * scale));
        const height = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(file);
          return;
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => resolve(blob || file),
          file.type === 'image/png' ? 'image/webp' : 'image/jpeg',
          quality
        );
      });

    const [imageBlob, thumbnailBlob] = await Promise.all([
      renderResized(1920, 0.88),
      renderResized(720, 0.82),
    ]);

    return { imageBlob, thumbnailBlob };
  } catch {
    return { imageBlob: file, thumbnailBlob: file };
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

/**
 * Generates a crisp poster frame thumbnail and reads duration from an uploaded video.
 */
export async function processVideoFile(file: File): Promise<{
  posterBlob: Blob | null;
  durationSeconds?: number;
}> {
  const videoUrl = URL.createObjectURL(file);
  try {
    const result = await new Promise<{ posterBlob: Blob | null; durationSeconds?: number }>(
      (resolve) => {
        const video = document.createElement('video');
        video.preload = 'auto';
        video.muted = true;
        video.playsInline = true;
        video.src = videoUrl;

        const timeout = window.setTimeout(() => {
          resolve({ posterBlob: null });
        }, 6000);

        video.onloadeddata = () => {
          const duration = Number.isFinite(video.duration) ? video.duration : undefined;
          const seekTo = duration && duration > 1 ? Math.min(1.5, duration * 0.25) : 0.2;
          video.currentTime = seekTo;

          video.onseeked = () => {
            window.requestAnimationFrame(() => {
              window.clearTimeout(timeout);
              const canvas = document.createElement('canvas');
              const scale = Math.min(1, 960 / Math.max(video.videoWidth || 640, 1));
              canvas.width = Math.max(1, Math.round((video.videoWidth || 640) * scale));
              canvas.height = Math.max(1, Math.round((video.videoHeight || 360) * scale));
              const ctx = canvas.getContext('2d');
              if (!ctx) {
                resolve({ posterBlob: null, durationSeconds: duration });
                return;
              }
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              canvas.toBlob(
                (blob) => resolve({ posterBlob: blob, durationSeconds: duration }),
                'image/jpeg',
                0.86
              );
            });
          };
        };

        video.onerror = () => {
          window.clearTimeout(timeout);
          resolve({ posterBlob: null });
        };
      }
    );
    return result;
  } finally {
    URL.revokeObjectURL(videoUrl);
  }
}

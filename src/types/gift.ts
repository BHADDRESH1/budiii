export interface PhotoMemory {
  id: string;
  caption: string;
  dateLabel?: string;
  imageBlob: Blob | null;
  thumbnailBlob: Blob | null;
  imageUrl?: string;
  thumbnailUrl?: string;
  isDefaultSlot?: boolean;
  createdAt: number;
  order: number;
}

export interface VideoMemory {
  id: string;
  title: string;
  description: string;
  videoBlob: Blob | null;
  posterBlob: Blob | null;
  videoUrl?: string;
  posterUrl?: string;
  durationSeconds?: number;
  isDefaultSlot?: boolean;
  createdAt: number;
  order: number;
}

export interface LoveReason {
  id: string;
  text: string;
  isCustom?: boolean;
  order: number;
}

export interface DreamItem {
  id: string;
  title: string;
  note: string;
  icon: string;
  wished: boolean;
  order: number;
}

export interface GiftTexts {
  openingEyebrow: string;
  openingGreeting: string;
  openingSubtext: string;
  openingButton: string;
  firstMessageHeading: string;
  firstMessageBody: string;
  firstMessageButton: string;
  galleryHeading: string;
  gallerySubheading: string;
  videosHeading: string;
  videosSubheading: string;
  reasonsHeading: string;
  reasonsSubheading: string;
  letterHeading: string;
  letterBody: string;
  dreamsHeading: string;
  dreamsSubheading: string;
  finalHeading: string;
  finalBody: string;
  finalLoveBanner: string;
  finalSubtext: string;
  finalHugButton: string;
  hugOverlayMessage: string;
}

export interface CustomAudioData {
  name: string;
  blob?: Blob;
  url?: string;
}

export interface BundledGiftManifest {
  bundleVersion: number;
  texts: GiftTexts;
  photos: Array<Omit<PhotoMemory, 'imageBlob' | 'thumbnailBlob'>>;
  videos: Array<Omit<VideoMemory, 'videoBlob' | 'posterBlob'>>;
  reasons: LoveReason[];
  dreams: DreamItem[];
  customAudio: { name: string; url: string } | null;
}

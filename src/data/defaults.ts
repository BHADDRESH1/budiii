import type { DreamItem, GiftTexts, LoveReason, PhotoMemory, VideoMemory } from '../types/gift';

export const DEFAULT_TEXTS: GiftTexts = {
  openingEyebrow: 'Someone created a little universe just for you...',
  openingGreeting: 'Hey My Love ❤️',
  openingSubtext: 'I have something special for you...',
  openingButton: 'Open Your Surprise ❤️',

  firstMessageHeading: 'Before You Explore This Little World...',
  firstMessageBody:
    "My love, I don't know if words will ever be enough to explain what you mean to me. But I wanted to create something special, something that reminds you how precious you are to me. Every picture, every video, and every little message here carries a piece of my heart. This is not just a website. It's a little world filled with my love for you.",
  firstMessageButton: "Let's Begin Our Story ❤️",

  galleryHeading: 'Our Beautiful Memories',
  gallerySubheading:
    'Every frame holds a heartbeat, a quiet laugh, and a piece of our forever.',

  videosHeading: 'Every Memory Has a Story, And Every Story Has You.',
  videosSubheading:
    'Press play whenever you want to relive the warmth of our favourite moments together.',

  reasonsHeading: 'A Million Reasons to Love You ❤️',
  reasonsSubheading:
    'If I listed every little thing I adore about you, this page would never end.',

  letterHeading: 'A Letter From My Heart, Just For You...',
  letterBody: `My Dearest Love,

Sometimes I sit quietly and think about how lucky I am to have you in my life.

You may never fully understand how much happiness your presence brings into my world. Your smile can make my worst day feel better. Your voice can bring peace to my heart. And even the smallest memories with you become something I want to treasure forever.

I don't promise that every day will be perfect. We may have misunderstandings, difficult moments, and days when things don't go as planned. But I want you to know that you are incredibly special to me.

I want to celebrate your happiness, support your dreams, listen to your thoughts, and stand beside you through life's beautiful and difficult moments.

If I could give you one thing in this world, it would be the ability to see yourself through my eyes. Then you would understand just how beautiful, precious, and irreplaceable you are to me.

Thank you for being you.
Thank you for being a beautiful part of my life.

I love you more than these words can ever explain.

Forever yours,
Your Love ❤️`,

  dreamsHeading: 'Things I Want to Experience With You',
  dreamsSubheading:
    'Every horizon feels warmer when I picture us walking toward it hand in hand.',

  finalHeading: 'If I Had to Choose Again...',
  finalBody: `I would still choose you.
In every lifetime, in every universe, and in every version of my story, I would find my way back to you.

Because you are not just someone I love.
You are someone my heart feels lucky to have.`,
  finalLoveBanner: 'I LOVE YOU SO MUCH ❤️',
  finalSubtext: 'Thank you for being my favourite person.',
  finalHugButton: 'One More Hug? 🤗',
  hugOverlayMessage: 'Sending you the biggest hug and a million kisses! ❤️',
};

export const DEFAULT_PHOTO_SLOTS: PhotoMemory[] = [
  {
    id: 'photo-slot-1',
    caption: 'Every time I look at you, I find another reason to smile. ❤️',
    dateLabel: 'Memory I',
    imageBlob: null,
    thumbnailBlob: null,
    isDefaultSlot: true,
    createdAt: 1,
    order: 0,
  },
  {
    id: 'photo-slot-2',
    caption: 'Your smile is my favourite view in this entire world.',
    dateLabel: 'Memory II',
    imageBlob: null,
    thumbnailBlob: null,
    isDefaultSlot: true,
    createdAt: 2,
    order: 1,
  },
  {
    id: 'photo-slot-3',
    caption: 'If I could save one moment forever, I would choose every moment spent with you.',
    dateLabel: 'Memory III',
    imageBlob: null,
    thumbnailBlob: null,
    isDefaultSlot: true,
    createdAt: 3,
    order: 2,
  },
  {
    id: 'photo-slot-4',
    caption:
      'You are not just a part of my life. You are one of the most beautiful parts of my existence.',
    dateLabel: 'Memory IV',
    imageBlob: null,
    thumbnailBlob: null,
    isDefaultSlot: true,
    createdAt: 4,
    order: 3,
  },
  {
    id: 'photo-slot-5',
    caption: 'Even the simplest moments become special when they are with you.',
    dateLabel: 'Memory V',
    imageBlob: null,
    thumbnailBlob: null,
    isDefaultSlot: true,
    createdAt: 5,
    order: 4,
  },
  {
    id: 'photo-slot-6',
    caption: 'My favourite memories are the ones where you are happy.',
    dateLabel: 'Memory VI',
    imageBlob: null,
    thumbnailBlob: null,
    isDefaultSlot: true,
    createdAt: 6,
    order: 5,
  },
];

export const DEFAULT_VIDEO_SLOTS: VideoMemory[] = [
  {
    id: 'video-slot-1',
    title: 'Our Favourite Moments',
    description: 'Some moments deserve to be watched again and again.',
    videoBlob: null,
    posterBlob: null,
    isDefaultSlot: true,
    createdAt: 1,
    order: 0,
  },
  {
    id: 'video-slot-2',
    title: 'Pieces of Happiness',
    description:
      "These aren't just videos. These are pieces of happiness that I want to keep forever.",
    videoBlob: null,
    posterBlob: null,
    isDefaultSlot: true,
    createdAt: 2,
    order: 1,
  },
];

export const ROMANTIC_VIDEO_PRESETS: Array<{ title: string; description: string }> = [
  {
    title: 'A Frame Full of Love',
    description:
      'Every second in this clip is a reminder of how bright life feels when you are beside me.',
  },
  {
    title: 'Captured Heartbeats',
    description:
      'If I could bottle this feeling and replay it forever, I would watch it every single day.',
  },
  {
    title: 'You, Being Effortlessly You',
    description:
      'I fall in love all over again every time I watch your smile come alive in this moment.',
  },
  {
    title: 'My Favourite Chapter',
    description:
      'Time moved forward, yet my heart stayed right here in this memory with you.',
  },
  {
    title: 'Purest Joy',
    description:
      'Just watching you happy here makes everything in my world feel warm and complete.',
  },
  {
    title: 'Forever Rewind',
    description:
      'Out of all the moments life has given me, the ones with you are my greatest treasure.',
  },
  {
    title: 'Little Universe in Motion',
    description:
      'No movie on earth could ever compare to the magic of our real memories together.',
  },
  {
    title: 'Always My Best View',
    description:
      'Even through a screen, seeing you like this brings instant peace to my heart.',
  },
];

export function looksLikeRawVideoFilename(title: string): boolean {
  const trimmed = title.trim();
  if (!trimmed) return true;
  return /^(whatsapp|vid|img|pxl|mov|screen|clip|video|dcim|dsc|record|our video #)/i.test(
    trimmed
  );
}

export const DEFAULT_REASONS: LoveReason[] = [
  { id: 'reason-1', text: 'Your beautiful smile.', order: 0 },
  { id: 'reason-2', text: 'The way you make my ordinary days special.', order: 1 },
  { id: 'reason-3', text: 'Your cute little expressions.', order: 2 },
  { id: 'reason-4', text: 'The happiness you bring into my life.', order: 3 },
  { id: 'reason-5', text: 'The way you make me feel loved.', order: 4 },
  { id: 'reason-6', text: 'Your beautiful heart.', order: 5 },
  { id: 'reason-7', text: 'Your presence makes everything feel better.', order: 6 },
  { id: 'reason-8', text: 'Because you are simply YOU.', order: 7 },
];

export const EXTRA_REASONS_POOL: string[] = [
  'The softness in your voice when you are sleepy.',
  'How my heart still skips a beat when I see your name on my phone.',
  'The kindness and warmth you show without even trying.',
  'The way your eyes light up when you talk about something you love.',
  'How safe and at home I feel whenever you are near me.',
  'Your contagious laugh that can turn any grey sky golden.',
  'The way you care about the little details that others miss.',
  'How you make me want to be the best version of myself every single day.',
  'The little glances we share that need no words at all.',
  'How even silence feels full and comforting when I am with you.',
  'Your strength, your grace, and the quiet magic you carry.',
  'Because loving you is the easiest, sweetest thing my heart has ever known.',
];

export const DEFAULT_DREAMS: DreamItem[] = [
  {
    id: 'dream-1',
    title: 'More beautiful memories together.',
    note: 'Filling countless pages of our own little storybook.',
    icon: 'sparkles',
    wished: false,
    order: 0,
  },
  {
    id: 'dream-2',
    title: 'Watching sunsets together.',
    note: 'Golden skies, quiet hands intertwined, and nowhere else to be.',
    icon: 'sunset',
    wished: false,
    order: 1,
  },
  {
    id: 'dream-3',
    title: 'Laughing over silly little things.',
    note: 'Late-night giggles and inside jokes only we understand.',
    icon: 'laugh',
    wished: false,
    order: 2,
  },
  {
    id: 'dream-4',
    title: 'Travelling to beautiful places.',
    note: 'New cities, scenic roads, and collecting memories across the map.',
    icon: 'compass',
    wished: false,
    order: 3,
  },
  {
    id: 'dream-5',
    title: "Celebrating each other's achievements.",
    note: 'Always cheering the loudest for every dream you chase.',
    icon: 'award',
    wished: false,
    order: 4,
  },
  {
    id: 'dream-6',
    title: 'Making countless unforgettable memories.',
    note: 'Ordinary Tuesdays and grand adventures, all with you.',
    icon: 'heart',
    wished: false,
    order: 5,
  },
];

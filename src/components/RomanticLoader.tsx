import { motion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';

export function RomanticLoader() {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.75, ease: 'easeInOut' }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[radial-gradient(circle_at_top,#4a0e24_0%,#210712_55%,#120309_100%)] px-6 text-center"
    >
      <div className="relative mb-7 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
          className="h-28 w-28 rounded-full border border-[#e0a899]/30 border-t-[#f8bbd0]"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
          className="absolute h-20 w-20 rounded-full border border-[#e6ddf5]/20 border-b-[#e0a899]"
        />
        <motion.div
          animate={{ scale: [1, 1.16, 1] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#f48fb1]/30 to-[#e0a899]/20 backdrop-blur-md"
        >
          <Heart className="h-6 w-6 fill-[#f8bbd0] text-[#f8bbd0]" />
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="flex items-center gap-2 text-xs uppercase tracking-[0.35em] text-[#e0a899]"
      >
        <Sparkles className="h-3.5 w-3.5" />
        <span>Just a moment</span>
        <Sparkles className="h-3.5 w-3.5" />
      </motion.div>

      <h2 className="font-serif-romantic mt-3 text-2xl font-medium tracking-wide text-[#fff8f2] sm:text-3xl">
        Preparing your little universe...
      </h2>
    </motion.div>
  );
}

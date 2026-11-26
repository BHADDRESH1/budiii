import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, Heart } from 'lucide-react';

export function BackToTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShow(window.scrollY > 420);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.button
          type="button"
          initial={{ opacity: 0, scale: 0.7, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.7, y: 16 }}
          whileHover={{ scale: 1.08, y: -2 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className="fixed right-5 bottom-5 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-[#f8bbd0]/40 bg-gradient-to-br from-[#6b1633]/90 to-[#2d0816]/90 text-[#fff8f2] shadow-[0_8px_28px_rgba(244,143,177,0.35)] backdrop-blur-md transition hover:border-[#f8bbd0]"
        >
          <div className="relative flex flex-col items-center">
            <ArrowUp className="h-4 w-4" />
            <Heart className="h-2.5 w-2.5 fill-[#f8bbd0] text-[#f8bbd0]" />
          </div>
        </motion.button>
      )}
    </AnimatePresence>
  );
}

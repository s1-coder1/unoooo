import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';

const COLORS = [
  { id: 'red',    emoji: '🔴', bg: '#E63946', glow: '#ff4d5e' },
  { id: 'yellow', emoji: '🟡', bg: '#FFD166', glow: '#ffe28a' },
  { id: 'green',  emoji: '🟢', bg: '#06D6A0', glow: '#3ef1b9' },
  { id: 'blue',   emoji: '🔵', bg: '#118AB2', glow: '#3ab5d9' },
];

const COLOR_LABEL_KEYS = {
  red: 'color.red', yellow: 'color.yellow', green: 'color.green', blue: 'color.blue',
};

export default function ColorPicker({ open, onPick, onCancel }) {
  const { t } = useTranslation();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center"
          onClick={onCancel}
        >
          <motion.div
            initial={{ scale: 0.85, y: 60, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.85, y: 40, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            className="glass-strong rounded-t-3xl sm:rounded-3xl p-5 text-center w-full sm:w-auto sm:max-w-xs mx-0 sm:mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="font-display font-bold text-base mb-4 text-white/80">
              🎨 {t('game.pickColor')}
            </p>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-2 sm:gap-3">
              {COLORS.map((c, i) => (
                <motion.button
                  key={c.id}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: i * 0.06, type: 'spring', stiffness: 420 }}
                  whileHover={{ scale: 1.08, y: -2 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => onPick(c.id)}
                  className="rounded-2xl font-display font-black text-white
                    flex flex-col items-center justify-center gap-1"
                  style={{
                    height: 72,
                    background: c.bg,
                    boxShadow: `0 4px 16px ${c.glow}55, 0 0 0 2px ${c.glow}40`,
                  }}
                >
                  <span className="text-xl">{c.emoji}</span>
                  <span className="text-xs">{t(COLOR_LABEL_KEYS[c.id], c.id)}</span>
                </motion.button>
              ))}
            </div>
            <button
              onClick={onCancel}
              className="mt-3 text-sm text-white/40 hover:text-white/60 transition-colors"
            >
              {t('common.cancel')}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

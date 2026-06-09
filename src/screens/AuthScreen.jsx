import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthStore.js';
import LanguageSwitch from '../components/LanguageSwitch.jsx';

export default function AuthScreen() {
  const { t } = useTranslation();
  const nav = useNavigate();
  const { signInGoogle, signInPlayGames, signInGuest, nickname, user, initOnlineWatcher } = useAuth();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    const cleanup = initOnlineWatcher();
    return cleanup;
  }, [initOnlineWatcher]);

  useEffect(() => {
    if (user && nickname) {
      nav('/lobby', { replace: true });
    } else if (user && !nickname) {
      nav('/nickname', { replace: true });
    }
  }, [user, nickname, nav]);

  async function handle(fn) {
    setBusy(true);
    setErr('');
    try {
      const res = await fn();
      if (res && !res.ok) setErr(t('auth.errorFailed'));
    } catch {
      setErr(t('auth.errorUnknown'));
    }
    setBusy(false);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 0.5 }}
      className="absolute inset-0 flex flex-col items-center justify-center px-6"
    >
      <div className="absolute top-4 right-4"><LanguageSwitch /></div>

      {/* Logo */}
      <motion.div className="mb-8 text-center">
        <motion.h1
          className="font-display text-5xl md:text-7xl font-black tracking-tight
                     bg-gradient-to-r from-neon-pink via-neon-purple to-neon-cyan
                     bg-clip-text text-transparent"
          animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
          transition={{ duration: 6, repeat: Infinity }}
          style={{ backgroundSize: '200% 200%' }}
        >
          {t('auth.title')}
        </motion.h1>
        <motion.p
          className="mt-3 text-white/60 text-center max-w-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          {t('auth.subtitle')}
        </motion.p>
      </motion.div>

      {/* Buttons */}
      <motion.div
        className="w-full max-w-sm space-y-3"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        {/* Google */}
        <motion.button
          whileHover={{ scale: 1.02, boxShadow: '0 0 20px rgba(255,46,151,0.4)' }}
          whileTap={{ scale: 0.97 }}
          disabled={busy}
          onClick={() => handle(signInGoogle)}
          className="btn-primary w-full flex items-center justify-center gap-3 relative overflow-hidden"
        >
          <motion.span
            className="absolute inset-0 bg-gradient-to-r from-neon-pink/20 to-transparent"
            initial={{ x: '-100%' }}
            whileHover={{ x: '100%' }}
            transition={{ duration: 0.5 }}
          />
          <GoogleIcon />
          {t('auth.signInGoogle')}
        </motion.button>

        {/* Play Games */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          disabled={busy}
          onClick={() => handle(signInPlayGames)}
          className="btn-ghost w-full flex items-center justify-center gap-3"
        >
          <PlayIcon />
          {t('auth.signInPlay')}
        </motion.button>

        {/* Guest */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          disabled={busy}
          onClick={() => handle(signInGuest)}
          className="w-full py-3 rounded-xl text-white/50 hover:text-white/80
                     border border-white/10 hover:border-white/30
                     text-sm transition-all duration-200"
        >
          👤 {t('auth.signInGuest')}
        </motion.button>

        <AnimatePresence>
          {busy && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center gap-2 text-sm text-white/50"
            >
              <motion.div
                className="w-4 h-4 rounded-full border-2 border-neon-cyan border-t-transparent"
                animate={{ rotate: 360 }}
                transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
              />
              {t('auth.loading')}
            </motion.div>
          )}
          {err && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center text-sm text-red-400"
            >
              {err}
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Floating decorative cards */}
      {[
        { color: '#E63946', rotate: -18, cls: 'left-[8%] top-[18%]', val: '7' },
        { color: '#06D6A0', rotate: 14, cls: 'right-[10%] top-[22%]', val: 'skip' },
        { color: '#FFD166', rotate: -8, cls: 'left-[12%] bottom-[14%]', val: '+2' },
        { color: '#118AB2', rotate: 22, cls: 'right-[8%] bottom-[18%]', val: '⇄' },
      ].map((fc, i) => (
        <FloatingCard key={i} {...fc} delay={i * 0.3} />
      ))}
    </motion.div>
  );
}

function FloatingCard({ color, rotate, cls, val, delay = 0 }) {
  return (
    <motion.div
      className={`absolute hidden md:block w-24 h-36 rounded-2xl shadow-card-3d ${cls}`}
      style={{ background: color, transform: `rotate(${rotate}deg)` }}
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{
        opacity: 1, scale: 1,
        y: [0, -18, 0],
        rotate: [rotate, rotate + 4, rotate],
      }}
      transition={{
        opacity: { delay, duration: 0.5 },
        scale: { delay, duration: 0.5 },
        y: { duration: 4 + delay, repeat: Infinity, ease: 'easeInOut', delay },
        rotate: { duration: 4 + delay, repeat: Infinity, ease: 'easeInOut', delay },
      }}
    >
      <div className="absolute inset-2 rounded-xl border-2 border-white/30 flex items-center justify-center">
        <span className="font-display font-black text-2xl text-white/90 drop-shadow-lg">{val}</span>
      </div>
    </motion.div>
  );
}

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden>
      <path fill="#4285F4" d="M21.35 11.1H12v2.8h5.35c-.5 2.4-2.6 4.15-5.35 4.15A6 6 0 0 1 6 12a6 6 0 0 1 6-6c1.56 0 2.98.6 4.05 1.57l2.12-2.12A9.5 9.5 0 0 0 12 2.5C6.98 2.5 2.95 6.53 2.95 12s4.03 9.5 9.05 9.5c5.22 0 8.68-3.67 8.68-8.83 0-.59-.06-1.04-.13-1.57z"/>
    </svg>
  );
}
function PlayIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden>
      <path fill="#34A853" d="M5 3l14 9-14 9V3z" />
    </svg>
  );
}

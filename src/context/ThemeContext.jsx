import { createContext, useContext, useEffect, useMemo, useRef } from 'react';
import { useAuth, tierFromPoints } from './AuthStore.js';

const ThemeContext = createContext(null);

const TIERS = {
  starter: {
    name: 'starter',
    bg: 'from-[#0f172a] via-[#111827] to-[#0b0f19]',
    accent: 'from-sky-400 to-emerald-400',
    badge: 'bg-sky-500/20 text-sky-300 border-sky-400/30',
    glow: '',
    musicKey: 'starter',
  },
  premium: {
    name: 'premium',
    bg: 'from-[#1a1033] via-[#251447] to-[#0b0f19]',
    accent: 'from-fuchsia-400 to-amber-300',
    badge: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/30',
    glow: 'shadow-[0_0_30px_rgba(217,70,239,0.25)]',
    musicKey: 'premium',
  },
  neon: {
    name: 'neon',
    bg: 'from-[#08001a] via-[#1a0033] to-[#000010]',
    accent: 'from-neon-pink via-neon-purple to-neon-cyan',
    badge: 'bg-neon-pink/20 text-neon-pink border-neon-pink/40',
    glow: 'shadow-neon-pink',
    musicKey: 'neon',
  },
};

const MUSIC = {
  starter: '/audio/starter.mp3',
  premium: '/audio/premium.mp3',
  neon: '/audio/neon.mp3',
};

/** Lightweight audio controller — no Howler dependency required.
 *  Falls back to Web Audio API. Silently ignores all errors so the
 *  app never crashes due to missing or blocked audio files. */
function createAudioController() {
  let current = null;
  let currentKey = null;

  function stop() {
    if (!current) return;
    try {
      current.pause();
      current.currentTime = 0;
    } catch (_) { /* ignore */ }
    current = null;
  }

  function play(key, src) {
    if (currentKey === key) return;
    stop();
    currentKey = key;
    try {
      const audio = new Audio(src);
      audio.loop = true;
      audio.volume = 0;
      // Only play after a user gesture has happened (autoplay policy)
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            // Fade in
            let vol = 0;
            const step = () => {
              vol = Math.min(vol + 0.02, 0.35);
              try { audio.volume = vol; } catch (_) { /* ignore */ }
              if (vol < 0.35) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
          })
          .catch(() => { /* Autoplay blocked — silently ignored */ });
      }
      current = audio;
    } catch (_) { /* HTMLAudioElement not available */ }
  }

  return { play, stop };
}

// Singleton so we don't recreate on re-renders
const audioCtrl = createAudioController();

export function ThemeProvider({ children }) {
  const points = useAuth((s) => s.points);
  const tier = tierFromPoints(points);
  const theme = TIERS[tier];

  const currentKeyRef = useRef(null);

  useEffect(() => {
    if (currentKeyRef.current === theme.musicKey) return;
    currentKeyRef.current = theme.musicKey;
    audioCtrl.play(theme.musicKey, MUSIC[theme.musicKey]);
  }, [theme.musicKey]);

  // Stop audio when component unmounts (e.g. app closes)
  useEffect(() => {
    return () => audioCtrl.stop();
  }, []);

  const value = useMemo(() => ({ tier, theme }), [tier, theme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be inside ThemeProvider');
  return ctx;
}

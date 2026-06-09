import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const FAKE_TAKEN_NICKS = new Set(['admin', 'uno', 'neon', 'wolf', 'test']);

export const useAuth = create(
  persist(
    (set, get) => ({
      user: null,
      nickname: null,
      points: 0,
      level: 1,
      isOnline: navigator.onLine,

      initOnlineWatcher() {
        const setOnline = () => set({ isOnline: true });
        const setOffline = () => set({ isOnline: false });
        window.addEventListener('online', setOnline);
        window.addEventListener('offline', setOffline);
        return () => {
          window.removeEventListener('online', setOnline);
          window.removeEventListener('offline', setOffline);
        };
      },

      // Google Sign In — stable ID bilan simulyatsiya
      async signInGoogle() {
        const existing = get().user;
        if (existing && existing.provider === 'google') return { ok: true };
        await new Promise((r) => setTimeout(r, 800));
        const storedId = localStorage.getItem('uno_google_stable_id');
        const id = storedId || ('gg_' + Math.random().toString(36).slice(2, 10));
        if (!storedId) localStorage.setItem('uno_google_stable_id', id);
        set({
          user: {
            id,
            provider: 'google',
            email: `${id}@gmail.com`,
            displayName: 'Google User',
            avatar: `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${id}`,
          },
        });
        return { ok: true };
      },

      async signInPlayGames() {
        const existing = get().user;
        if (existing && existing.provider === 'play') return { ok: true };
        await new Promise((r) => setTimeout(r, 800));
        const storedId = localStorage.getItem('uno_play_stable_id');
        const id = storedId || ('pg_' + Math.random().toString(36).slice(2, 10));
        if (!storedId) localStorage.setItem('uno_play_stable_id', id);
        set({
          user: {
            id,
            provider: 'play',
            email: null,
            displayName: 'Play Games User',
            avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${id}`,
          },
        });
        return { ok: true };
      },

      // Guest kirish
      async signInGuest() {
        await new Promise((r) => setTimeout(r, 400));
        const id = 'guest_' + Math.random().toString(36).slice(2, 8);
        set({
          user: {
            id,
            provider: 'guest',
            email: null,
            displayName: 'Guest',
            avatar: `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${id}`,
          },
        });
        return { ok: true };
      },

      async checkNickname(nick) {
        await new Promise((r) => setTimeout(r, 350));
        if (FAKE_TAKEN_NICKS.has(nick.toLowerCase())) return false;
        return true;
      },

      async setNickname(nick) {
        const ok = await get().checkNickname(nick);
        if (!ok) return false;
        set({ nickname: nick });
        return true;
      },

      addPoints(p) {
        const next = Math.max(0, get().points + p);
        const newLevel = Math.max(1, Math.floor(next / 50) + 1);
        set({ points: next, level: newLevel });
      },

      // Logout — faqat session o'chadi
      logout() {
        set({ user: null });
      },

      fullReset() {
        localStorage.removeItem('uno_google_stable_id');
        localStorage.removeItem('uno_play_stable_id');
        set({ user: null, nickname: null, points: 0, level: 1 });
      },
    }),
    { name: 'uno_auth' }
  )
);

export function tierFromPoints(points) {
  if (points >= 201) return 'neon';
  if (points >= 101) return 'premium';
  return 'starter';
}

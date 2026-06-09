import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Search, UserPlus, MailCheck } from 'lucide-react';

// Mock friend list & directory; wire to backend in production.
const MOCK_DIRECTORY = [
  { nick: 'NeonWolf', online: true },
  { nick: 'CyberFox', online: true },
  { nick: 'PixelPanda', online: false },
  { nick: 'GhostRider', online: true },
  { nick: 'LunarKnight', online: false },
];

export default function FriendsPanel() {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [friends, setFriends] = useState(() => {
    try { return JSON.parse(localStorage.getItem('uno_friends') || '[]'); }
    catch { return []; }
  });
  const [pending, setPending] = useState([]);

  useEffect(() => {
    localStorage.setItem('uno_friends', JSON.stringify(friends));
  }, [friends]);

  useEffect(() => {
    if (!query) return setResults([]);
    const id = setTimeout(() => {
      const q = query.toLowerCase();
      setResults(
        MOCK_DIRECTORY.filter(
          (u) => u.nick.toLowerCase().includes(q) && !friends.find((f) => f.nick === u.nick)
        )
      );
    }, 200);
    return () => clearTimeout(id);
  }, [query, friends]);

  const sorted = useMemo(
    () => [...friends].sort((a, b) => Number(b.online) - Number(a.online)),
    [friends]
  );

  function addFriend(u) {
    setPending((p) => [...p, u.nick]);
    setTimeout(() => {
      setFriends((f) => [...f, u]);
      setPending((p) => p.filter((n) => n !== u.nick));
      setQuery('');
    }, 700);
  }

  return (
    <div className="glass rounded-3xl p-5">
      <h3 className="font-display font-bold text-lg mb-3">{t('friends.title')}</h3>

      <div className="relative">
        <Search className="absolute left-3 top-3.5 w-4 h-4 text-white/40" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('friends.search')}
          className="input pl-10"
        />
      </div>

      <AnimatePresence>
        {results.length > 0 && (
          <motion.ul
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-2 space-y-1.5"
          >
            {results.map((u) => (
              <li
                key={u.nick}
                className="flex items-center justify-between glass rounded-xl px-3 py-2"
              >
                <span className="flex items-center gap-2 text-sm">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      u.online ? 'bg-emerald-400' : 'bg-white/30'
                    }`}
                  />
                  {u.nick}
                </span>
                <button
                  disabled={pending.includes(u.nick)}
                  onClick={() => addFriend(u)}
                  className="text-xs btn-ghost py-1 px-2 flex items-center gap-1"
                >
                  {pending.includes(u.nick) ? <MailCheck className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                  {pending.includes(u.nick) ? t('friends.pending') : t('friends.send')}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>

      {/* Friends list */}
      <div className="mt-4 space-y-1.5 max-h-72 overflow-y-auto pr-1">
        {sorted.length === 0 && (
          <p className="text-sm text-white/50 text-center py-6">{t('friends.empty')}</p>
        )}
        {sorted.map((f) => (
          <motion.div
            layout
            key={f.nick}
            className="flex items-center justify-between glass rounded-xl px-3 py-2"
          >
            <span className="flex items-center gap-2 text-sm">
              <span
                className={`w-2 h-2 rounded-full ${
                  f.online ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-white/30'
                }`}
              />
              {f.nick}
              <span className="text-xs text-white/40">
                {f.online ? t('friends.online') : t('friends.offline')}
              </span>
            </span>
            <button className="text-xs btn-ghost py-1 px-2">
              {t('friends.invite')}
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

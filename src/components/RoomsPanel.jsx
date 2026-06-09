import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useEffect, useState, useCallback } from 'react';
import { useTheme } from '../context/ThemeContext.jsx';
import { useAuth } from '../context/AuthStore.js';
import { getRooms, createRoom, joinRoom, cleanupOldRooms } from '../game/multiplayerStore.js';
import { Users, Zap, Wifi, WifiOff, Plus, Bot, Globe } from 'lucide-react';

const MODES = [
  { size: 2, labelKey: 'rooms.duel',    descKey: 'rooms.1v1'      },
  { size: 4, labelKey: 'rooms.players4', descKey: 'rooms.4p'      },
  { size: 6, labelKey: 'rooms.players6', descKey: 'rooms.6p'      },
  { size: 8, labelKey: 'rooms.players8', descKey: 'rooms.8p'      },
];

export default function RoomsPanel({ onJoin }) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { isOnline, user, nickname } = useAuth();
  const [tab, setTab] = useState('online');
  const [rooms, setRooms] = useState({});
  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState(null);

  const refreshRooms = useCallback(() => {
    cleanupOldRooms();
    setRooms(getRooms());
  }, []);

  useEffect(() => {
    refreshRooms();
    const interval = setInterval(refreshRooms, 2000);
    const handler = () => refreshRooms();
    window.addEventListener('storage', handler);
    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handler);
    };
  }, [refreshRooms]);

  async function handleCreateRoom(size) {
    setCreating(true);
    const roomId = createRoom({ size, nickname, userId: user?.id });
    setTimeout(() => {
      setCreating(false);
      onJoin(roomId, { roomSize: size, online: true });
    }, 600);
  }

  async function handleJoinRoom(roomId, size) {
    setJoining(roomId);
    const res = joinRoom(roomId, { nickname, userId: user?.id });
    setTimeout(() => {
      setJoining(null);
      if (res.ok) {
        onJoin(roomId, { roomSize: size, online: true });
      }
    }, 400);
  }

  function handleBotGame(size) {
    const fakeId = 'bot_' + size + '_' + Date.now();
    onJoin(fakeId, { roomSize: size, offline: true });
  }

  const onlineRooms = Object.values(rooms).filter(r => r.state === 'waiting');

  return (
    <div className="glass-strong rounded-3xl p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-display text-xl font-bold">{t('menu.rooms')}</h2>
        <div className="flex items-center gap-2">
          {isOnline
            ? <span className="flex items-center gap-1 text-xs text-emerald-400 glass rounded-full px-2 py-1">
                <Wifi className="w-3 h-3" /> Online
              </span>
            : <span className="flex items-center gap-1 text-xs text-amber-400 glass rounded-full px-2 py-1">
                <WifiOff className="w-3 h-3" /> Offline
              </span>
          }
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-5">
        {[
          { id: 'online', icon: Globe, labelKey: 'rooms.tabOnline' },
          { id: 'bot',    icon: Bot,   labelKey: 'rooms.tabBots'   },
        ].map(({ id, icon: Icon, labelKey }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all
              ${tab === id
                ? `bg-gradient-to-r ${theme.accent} text-black`
                : 'glass text-white/60 hover:text-white/90'
              }`}
          >
            <Icon className="w-4 h-4" />
            {t(labelKey)}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {tab === 'online' ? (
          <motion.div
            key="online"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
          >
            {/* Create room */}
            <div className="mb-4">
              <p className="text-xs text-white/40 mb-3 uppercase tracking-wider">
                {t('rooms.createNew')}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {MODES.map(({ size, labelKey }) => (
                  <motion.button
                    key={size}
                    whileHover={{ scale: 1.03, y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleCreateRoom(size)}
                    disabled={creating}
                    className={`glass rounded-2xl p-3 flex flex-col items-center gap-1
                      border border-white/10 hover:border-white/30 transition-all
                      disabled:opacity-50`}
                  >
                    <span className={`font-display font-black text-lg bg-gradient-to-r ${theme.accent} bg-clip-text text-transparent`}>
                      {t(labelKey)}
                    </span>
                    <Plus className="w-4 h-4 text-white/40 mt-1" />
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Open rooms */}
            <p className="text-xs text-white/40 mb-3 uppercase tracking-wider">
              {t('rooms.openRooms')} ({onlineRooms.length})
            </p>
            {onlineRooms.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass rounded-2xl p-6 text-center text-white/40 text-sm"
              >
                <Globe className="w-8 h-8 mx-auto mb-2 opacity-30" />
                {t('rooms.noRooms')}
              </motion.div>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                <AnimatePresence>
                  {onlineRooms.map((room, i) => {
                    const mode = MODES.find(m => m.size === room.size) || { labelKey: 'rooms.players' };
                    const isFull = room.players.length >= room.size;
                    return (
                      <motion.div
                        key={room.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ delay: i * 0.04 }}
                        className="glass rounded-2xl p-3 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <span className={`font-display font-bold text-sm bg-gradient-to-r ${theme.accent} bg-clip-text text-transparent`}>
                            {t(mode.labelKey)}
                          </span>
                          <div className="flex items-center gap-1 text-xs text-white/50">
                            <Users className="w-3 h-3" />
                            {room.players.length}/{room.size}
                          </div>
                          <div className="flex gap-0.5">
                            {room.players.map(p => (
                              <span key={p.id} className="text-xs glass px-1.5 py-0.5 rounded-full text-white/70">
                                {p.nick}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {room.ping && (
                            <span className="text-[10px] text-emerald-400">{room.ping}ms</span>
                          )}
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleJoinRoom(room.id, room.size)}
                            disabled={isFull || joining === room.id}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all
                              ${isFull
                                ? 'glass text-white/30 cursor-not-allowed'
                                : `bg-gradient-to-r ${theme.accent} text-black`
                              }`}
                          >
                            {joining === room.id ? '...' : isFull ? t('rooms.full') : t('rooms.join')}
                          </motion.button>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="bot"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
          >
            <p className="text-xs text-white/40 mb-4 uppercase tracking-wider">
              {t('rooms.selectMode')}
            </p>
            <div className="grid grid-cols-2 gap-3">
              {MODES.map(({ size, labelKey }) => (
                <motion.button
                  key={size}
                  whileHover={{ scale: 1.02, y: -3 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleBotGame(size)}
                  className="glass rounded-2xl p-4 flex flex-col items-start gap-2
                    border border-white/10 hover:border-white/30 transition-all group"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className={`font-display font-black text-xl bg-gradient-to-r ${theme.accent} bg-clip-text text-transparent`}>
                      {t(labelKey)}
                    </span>
                    <Bot className="w-5 h-5 text-white/30 group-hover:text-white/60 transition-colors" />
                  </div>
                  <div className="flex items-center gap-1 text-xs text-white/40">
                    <Users className="w-3 h-3" />
                    {t('rooms.youPlus', { count: size - 1 })}
                  </div>
                  <div className={`w-full h-1 rounded-full bg-gradient-to-r ${theme.accent} opacity-40
                    group-hover:opacity-80 transition-opacity`} />
                </motion.button>
              ))}
            </div>
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleBotGame(4)}
              className={`mt-4 w-full py-3 rounded-2xl font-semibold text-sm
                bg-gradient-to-r ${theme.accent} text-black flex items-center justify-center gap-2`}
            >
              <Zap className="w-4 h-4" />
              {t('rooms.quickPlay4')}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

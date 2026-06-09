import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth, tierFromPoints } from '../context/AuthStore.js';
import { useTheme } from '../context/ThemeContext.jsx';
import LanguageSwitch from '../components/LanguageSwitch.jsx';
import FriendsPanel from '../components/FriendsPanel.jsx';
import RoomsPanel from '../components/RoomsPanel.jsx';
import ProfileCard from '../components/ProfileCard.jsx';
import { LogOut } from 'lucide-react';

export default function LobbyScreen() {
  const { t } = useTranslation();
  const nav = useNavigate();
  const { nickname, points, level, logout, user } = useAuth();
  const { theme } = useTheme();
  const tier = tierFromPoints(points);

  function handleJoin(roomId, options = {}) {
    nav(`/game/${roomId}`, { state: options });
  }

  function handleLogout() {
    logout();
    nav('/auth', { replace: true });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.45 }}
      className="absolute inset-0 overflow-y-auto p-4 md:p-6"
    >
      {/* Top bar */}
      <header className="flex items-center justify-between mb-5">
        <motion.h1
          className="font-display text-2xl md:text-3xl font-black tracking-wider"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <span className={`bg-gradient-to-r ${theme.accent} bg-clip-text text-transparent`}>
            UNO
          </span>{' '}
          <span className="text-white/80">Neon Arena</span>
        </motion.h1>
        <div className="flex items-center gap-2">
          <LanguageSwitch />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleLogout}
            className="btn-ghost text-sm flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            {t('menu.logout')}
          </motion.button>
        </div>
      </header>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left */}
        <aside className="lg:col-span-4 space-y-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
          >
            <ProfileCard
              nickname={nickname}
              level={level}
              points={points}
              avatar={user?.avatar}
              tier={tier}
            />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.25 }}
          >
            <FriendsPanel />
          </motion.div>
        </aside>

        {/* Right */}
        <motion.main
          className="lg:col-span-8"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <RoomsPanel onJoin={handleJoin} />
        </motion.main>
      </div>
    </motion.div>
  );
}

import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext.jsx';

export default function ProfileCard({ nickname, level, points, avatar, tier }) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const pct = Math.min(100, (points % 50) * 2);

  return (
    <motion.div
      layout
      className={`glass-strong rounded-3xl p-5 ${theme.glow} transition-shadow`}
    >
      <div className="flex items-center gap-4">
        <div className="relative">
          <img
            src={avatar || '/avatar-default.svg'}
            onError={(e) => { e.currentTarget.src = '/avatar-default.svg'; }}
            alt="avatar"
            loading="lazy"
            className="w-14 h-14 xs:w-16 xs:h-16 rounded-2xl bg-white/10 border border-white/15 object-cover"
          />
          <span
            className={`absolute -bottom-1 -right-1 text-[10px] px-2 py-0.5 rounded-full
                        border ${theme.badge} font-bold uppercase`}
          >
            {tier}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs uppercase tracking-widest text-white/50">
            {t('menu.level')} {level}
          </p>
          <p className="font-display text-xl font-bold truncate">{nickname}</p>
          <p className="text-sm text-white/70">
            {points} <span className="text-white/40">{t('menu.points')}</span>
          </p>
        </div>
      </div>
      {/* XP bar */}
      <div className="mt-4 h-2 rounded-full bg-white/5 overflow-hidden">
        <motion.div
          className={`h-full bg-gradient-to-r ${theme.accent}`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      </div>
    </motion.div>
  );
}

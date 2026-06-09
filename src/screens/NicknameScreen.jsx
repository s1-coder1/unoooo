import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthStore.js';

const NICK_RX = /^[A-Za-z0-9_]+$/;

export default function NicknameScreen() {
  const { t } = useTranslation();
  const nav = useNavigate();
  const { user, nickname, checkNickname, setNickname } = useAuth();
  const [val, setVal] = useState('');
  const [status, setStatus] = useState('idle'); // idle|checking|free|taken|invalid|short
  const [submitting, setSubmitting] = useState(false);

  // Agar nickname allaqachon o'rnatilgan bo'lsa, lobby ga yubor
  useEffect(() => {
    if (!user) nav('/auth', { replace: true });
    else if (nickname) nav('/lobby', { replace: true });
  }, [user, nickname, nav]);

  // Debounced uniqueness check
  useEffect(() => {
    if (val.length === 0) return setStatus('idle');
    if (val.length < 3) return setStatus('short');
    if (!NICK_RX.test(val)) return setStatus('invalid');
    setStatus('checking');
    const id = setTimeout(async () => {
      const ok = await checkNickname(val);
      setStatus(ok ? 'free' : 'taken');
    }, 300);
    return () => clearTimeout(id);
  }, [val, checkNickname]);

  async function submit() {
    if (status !== 'free') return;
    setSubmitting(true);
    const ok = await setNickname(val);
    setSubmitting(false);
    if (ok) nav('/lobby', { replace: true });
    else setStatus('taken');
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="absolute inset-0 flex items-center justify-center px-6"
    >
      <div className="glass-strong rounded-3xl p-8 w-full max-w-md shadow-2xl">
        <h2 className="font-display text-2xl font-bold mb-1">{t('nick.title')}</h2>
        <p className="text-sm text-white/60 mb-6">{t('nick.subtitle')}</p>

        <input
          autoFocus
          value={val}
          onChange={(e) => setVal(e.target.value.trim())}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          placeholder={t('nick.placeholder')}
          maxLength={20}
          className="input text-lg"
        />

        <div className="h-6 mt-2 text-sm">
          {status === 'short' && <span className="text-amber-300">{t('nick.tooShort')}</span>}
          {status === 'invalid' && <span className="text-amber-300">{t('nick.invalid')}</span>}
          {status === 'checking' && <span className="text-white/50">{t('nick.checking')}</span>}
          {status === 'free' && <span className="text-emerald-400">{t('nick.available')}</span>}
          {status === 'taken' && <span className="text-rose-400">{t('nick.taken')}</span>}
        </div>

        <motion.button
          whileTap={{ scale: 0.97 }}
          disabled={status !== 'free' || submitting}
          onClick={submit}
          className="btn-primary w-full mt-4 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {submitting ? '...' : t('nick.confirm')}
        </motion.button>
      </div>
    </motion.div>
  );
}

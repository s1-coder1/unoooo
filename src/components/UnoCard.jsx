import { motion } from 'framer-motion';
import { memo } from 'react';

const COLOR_MAP = {
  red:    { bg: '#E63946', glow: '#ff4d5e', light: '#ff8a94' },
  yellow: { bg: '#FFD166', glow: '#ffe28a', light: '#fff0b3' },
  green:  { bg: '#06D6A0', glow: '#3ef1b9', light: '#7fffd4' },
  blue:   { bg: '#118AB2', glow: '#3ab5d9', light: '#7dd0e8' },
  wild:   { bg: '#0B0F19', glow: '#a855f7', light: '#c084fc' },
};

const SYMBOL = {
  skip:    '⊘',
  reverse: '⇄',
  draw2:   '+2',
  wild:    '★',
  wild4:   '+4',
};

/**
 * UNO card — mobile-first, tel ekraniga moslashgan
 * size: 'xs' | 'sm' | 'md' | 'lg'
 */
function UnoCard({ card, size = 'md', faceDown = false, neon = false, dim = false }) {
  const dims = {
    xs: { w: 38,  h: 56,  fs: 14, sub: 7,  r: 6  },
    sm: { w: 50,  h: 74,  fs: 20, sub: 9,  r: 8  },
    md: { w: 68,  h: 100, fs: 28, sub: 11, r: 10 },
    lg: { w: 90,  h: 132, fs: 38, sub: 13, r: 12 },
  }[size] ?? { w: 68, h: 100, fs: 28, sub: 11, r: 10 };

  if (faceDown) {
    return (
      <div
        className="gpu shadow-card-3d relative overflow-hidden"
        style={{
          width: dims.w,
          height: dims.h,
          borderRadius: dims.r,
          background: 'linear-gradient(135deg,#1e1b4b,#0b0f19)',
          border: '2px solid rgba(255,255,255,0.12)',
          flexShrink: 0,
        }}
      >
        <div
          className="absolute flex items-center justify-center"
          style={{ inset: 3, borderRadius: dims.r - 3, border: '1.5px solid rgba(255,255,255,0.15)' }}
        >
          <span
            className="font-display font-black italic"
            style={{
              fontSize: dims.fs * 0.5,
              background: 'linear-gradient(135deg,#ff2e97,#00f0ff)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter: neon ? 'drop-shadow(0 0 6px #ff2e97)' : 'none',
            }}
          >
            UNO
          </span>
        </div>
      </div>
    );
  }

  const c = COLOR_MAP[card.color] || COLOR_MAP.wild;
  const isWild = card.color === 'wild';
  const symbol = SYMBOL[card.value] ?? card.value;

  return (
    <div
      className="gpu relative overflow-hidden"
      style={{
        width: dims.w,
        height: dims.h,
        borderRadius: dims.r,
        background: isWild
          ? 'conic-gradient(#E63946,#FFD166,#06D6A0,#118AB2,#E63946)'
          : `linear-gradient(145deg, ${c.light}22, ${c.bg})`,
        border: '2px solid rgba(255,255,255,0.22)',
        boxShadow: neon
          ? `0 0 10px ${c.glow}, 0 0 24px ${c.glow}55, 0 6px 16px rgba(0,0,0,0.5)`
          : `0 6px 16px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.2)`,
        filter: dim ? 'grayscale(0.6) brightness(0.6)' : 'none',
        transition: 'filter 0.25s, box-shadow 0.2s',
        flexShrink: 0,
      }}
    >
      {/* White oval */}
      <div
        className="absolute bg-white/90"
        style={{
          borderRadius: '50%',
          width: '76%',
          height: '76%',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%) rotate(-22deg)',
        }}
      />
      {/* Top-left corner */}
      <span
        className="absolute font-display font-black"
        style={{
          top: 3,
          left: 4,
          fontSize: dims.sub,
          color: '#fff',
          textShadow: '0 1px 3px rgba(0,0,0,0.5)',
          lineHeight: 1,
        }}
      >
        {symbol}
      </span>
      {/* Bottom-right corner */}
      <span
        className="absolute font-display font-black rotate-180"
        style={{
          bottom: 3,
          right: 4,
          fontSize: dims.sub,
          color: '#fff',
          textShadow: '0 1px 3px rgba(0,0,0,0.5)',
          lineHeight: 1,
        }}
      >
        {symbol}
      </span>
      {/* Center */}
      <span
        className="absolute inset-0 flex items-center justify-center font-display font-black"
        style={{
          fontSize: dims.fs,
          color: isWild ? '#0B0F19' : c.bg,
          textShadow: isWild ? 'none' : `0 0 8px rgba(0,0,0,0.3)`,
          zIndex: 1,
        }}
      >
        {symbol}
      </span>
      {/* Shine overlay */}
      <div
        className="absolute pointer-events-none"
        style={{
          top: 0, left: 0, right: 0, height: '45%',
          borderRadius: `${dims.r}px ${dims.r}px 50% 50%`,
          background: 'linear-gradient(180deg, rgba(255,255,255,0.18) 0%, transparent 100%)',
        }}
      />
    </div>
  );
}

export default memo(UnoCard);

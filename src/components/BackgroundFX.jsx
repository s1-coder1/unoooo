import { motion } from 'framer-motion';
import { useMemo } from 'react';

const CARD_COLORS = ['#E63946', '#06D6A0', '#FFD166', '#118AB2', '#a855f7', '#ff2e97'];

export default function BackgroundFX() {
  // Reduced counts for better mobile performance
  const particles = useMemo(() =>
    Array.from({ length: 12 }, (_, i) => ({
      id: i,
      color: CARD_COLORS[i % CARD_COLORS.length],
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 3 + Math.random() * 6,
      duration: 9 + Math.random() * 10,
      delay: Math.random() * 6,
    })),
  []);

  const floatingCards = useMemo(() =>
    Array.from({ length: 5 }, (_, i) => ({
      id: i,
      color: CARD_COLORS[i % CARD_COLORS.length],
      x: 5 + Math.random() * 90,
      y: 5 + Math.random() * 90,
      rotate: Math.random() * 360,
      duration: 14 + Math.random() * 8,
      delay: Math.random() * 4,
    })),
  []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0" aria-hidden>
      {/* Deep space gradient */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 70% 50% at 15% 20%, rgba(255,46,151,0.18) 0%, transparent 60%),
            radial-gradient(ellipse 70% 50% at 85% 80%, rgba(0,240,255,0.15) 0%, transparent 60%),
            radial-gradient(ellipse 60% 60% at 50% 50%, rgba(168,85,247,0.12) 0%, transparent 65%),
            linear-gradient(160deg, #070a14 0%, #0b0f1e 50%, #0d0f1a 100%)
          `,
        }}
      />

      {/* Subtle grid */}
      <svg className="absolute inset-0 w-full h-full" style={{ opacity: 0.04 }} preserveAspectRatio="none">
        <defs>
          <pattern id="grid" width="56" height="56" patternUnits="userSpaceOnUse">
            <path d="M 56 0 L 0 0 0 56" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="0.5"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>

      {/* Floating mini cards */}
      {floatingCards.map((fc) => (
        <motion.div
          key={fc.id}
          className="absolute rounded-lg"
          style={{
            left: `${fc.x}%`,
            top: `${fc.y}%`,
            width: 22,
            height: 32,
            background: `linear-gradient(145deg, ${fc.color}cc, ${fc.color}55)`,
            rotate: fc.rotate,
            border: '1px solid rgba(255,255,255,0.25)',
            opacity: 0.08,
          }}
          animate={{
            y: [0, -28, 0],
            rotate: [fc.rotate, fc.rotate + 18, fc.rotate],
            opacity: [0.05, 0.13, 0.05],
          }}
          transition={{
            duration: fc.duration,
            delay: fc.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Glowing particles */}
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            background: p.color,
            boxShadow: `0 0 ${p.size * 2.5}px ${p.color}`,
          }}
          animate={{
            opacity: [0, 0.55, 0],
            scale: [0, 1, 0],
            y: [0, -50],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'easeOut',
          }}
        />
      ))}

      {/* Scanline overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(255,255,255,0.012) 3px, rgba(255,255,255,0.012) 4px)',
          opacity: 1,
        }}
      />

      {/* Corner vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.5) 100%)',
        }}
      />
    </div>
  );
}

import { motion, useMotionValue, useTransform, AnimatePresence } from 'framer-motion';
import { useRef, useState, useCallback } from 'react';
import UnoCard from './UnoCard.jsx';

/**
 * PlayerHand — mobile-first, telefon ekraniga to'liq moslashgan
 * Kichik ekranlarda kartalar xs/sm o'lchamda, overlap kamroq
 */
export default function PlayerHand({ cards, canPlay, onPlay, dropZoneRef, neon = false, disabled = false }) {
  const [hovered, setHovered] = useState(null);
  const [played, setPlayed] = useState(null);
  const count = cards.length;

  // Dinamik o'lcham: ko'p karta bo'lsa kichroq
  const cardSize = count > 10 ? 'xs' : count > 7 ? 'sm' : 'md';
  const cardW = { xs: 38, sm: 50, md: 68 }[cardSize];

  // Spread va overlap ni ekran kengligiga moslashtirish
  // Max width ~360px (tel), 540px (katta tel)
  const maxWidth = typeof window !== 'undefined' ? Math.min(window.innerWidth - 24, 480) : 360;
  const totalW = cardW + (count - 1) * Math.min(cardW * 0.55, (maxWidth - cardW) / Math.max(count - 1, 1));
  const overlap = count <= 1 ? 0 : Math.min(cardW * 0.55, (maxWidth - cardW) / Math.max(count - 1, 1));

  const spread = count <= 1 ? 0 : Math.min(30, 6 + count * 2);

  const containerH = cardSize === 'xs' ? 110 : cardSize === 'sm' ? 130 : 160;

  return (
    <div
      className="absolute bottom-0 left-1/2 -translate-x-1/2 flex justify-center items-end pb-1 pointer-events-none"
      style={{ width: '100%', height: containerH }}
    >
      <div
        className="relative flex items-end pointer-events-auto"
        style={{ height: containerH - 8 }}
      >
        <AnimatePresence>
          {cards.map((card, i) => {
            const t = count === 1 ? 0.5 : i / (count - 1);
            const rot = -spread / 2 + t * spread;
            const x = (i - (count - 1) / 2) * overlap;
            const playable = !disabled && canPlay(card);
            const isHover = hovered === card.id;

            return (
              <DraggableCard
                key={card.id}
                card={card}
                rot={rot}
                x={x}
                z={isHover ? 100 : i}
                hover={isHover}
                playable={playable}
                neon={neon}
                size={cardSize}
                onHoverStart={() => setHovered(card.id)}
                onHoverEnd={() => setHovered((h) => h === card.id ? null : h)}
                dropZoneRef={dropZoneRef}
                onPlay={() => {
                  setPlayed(card.id);
                  setTimeout(() => setPlayed(null), 500);
                  onPlay(card);
                }}
                played={played === card.id}
              />
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}

function DraggableCard({ card, rot, x, z, hover, playable, neon, size, onHoverStart, onHoverEnd, dropZoneRef, onPlay, played }) {
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const rotZ = useTransform(dragX, [-120, 0, 120], [rot - 8, rot, rot + 8]);

  function handleDragEnd(_, info) {
    const dz = dropZoneRef?.current;
    if (!dz) return;
    const r = dz.getBoundingClientRect();
    const inside =
      info.point.x >= r.left && info.point.x <= r.right &&
      info.point.y >= r.top  && info.point.y <= r.bottom;
    if (inside && playable) onPlay();
  }

  const liftY = size === 'xs' ? -30 : size === 'sm' ? -38 : -46;

  return (
    <motion.div
      className={`absolute bottom-0 ${playable ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'}`}
      style={{
        x: dragX,
        y: dragY,
        rotate: rotZ,
        zIndex: z,
        translateX: x,
        transformOrigin: '50% 120%',
      }}
      initial={{ y: 160, opacity: 0, rotate: rot }}
      animate={{
        y: hover ? liftY : 0,
        opacity: 1,
        scale: hover ? 1.12 : 1,
      }}
      exit={{ y: played ? -120 : 90, opacity: 0, scale: 0.65, transition: { duration: 0.28 } }}
      transition={{ type: 'spring', stiffness: 360, damping: 28, mass: 0.5 }}
      whileTap={playable ? { scale: 1.1, y: liftY * 0.6 } : {}}
      onHoverStart={onHoverStart}
      onHoverEnd={onHoverEnd}
      drag={playable}
      dragSnapToOrigin
      dragElastic={0.12}
      dragMomentum={false}
      dragTransition={{ bounceStiffness: 450, bounceDamping: 28 }}
      onDragEnd={handleDragEnd}
      onClick={() => { if (playable) onPlay(); }}
    >
      <UnoCard card={card} size={size} neon={neon} dim={!playable} />

      {/* Hover glow ring */}
      <AnimatePresence>
        {hover && playable && (
          <motion.div
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 pointer-events-none rounded-xl"
            style={{ boxShadow: '0 0 0 2px rgba(255,255,255,0.9), 0 0 18px rgba(255,255,255,0.35)' }}
          />
        )}
      </AnimatePresence>

      {/* Playable dot */}
      {playable && !hover && (
        <motion.div
          className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-emerald-400"
          animate={{ scale: [1, 1.6, 1], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 1.1, repeat: Infinity }}
        />
      )}
    </motion.div>
  );
}

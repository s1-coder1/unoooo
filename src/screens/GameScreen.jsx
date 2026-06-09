import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth, tierFromPoints } from '../context/AuthStore.js';
import { useTheme } from '../context/ThemeContext.jsx';
import {
  applyAction, canPlay, createGame, pickAiMove,
} from '../game/unoEngine.js';
import {
  subscribeRoom, updateGameState, getRooms, leaveRoom,
} from '../game/multiplayerStore.js';
import UnoCard from '../components/UnoCard.jsx';
import PlayerHand from '../components/PlayerHand.jsx';
import ColorPicker from '../components/ColorPicker.jsx';
import { Wifi, WifiOff, ArrowLeft, Trophy, Frown } from 'lucide-react';

export default function GameScreen() {
  const { t } = useTranslation();
  const nav = useNavigate();
  const { roomId } = useParams();
  const location = useLocation();
  const { nickname, points, addPoints, user } = useAuth();
  const tier = tierFromPoints(points);
  const { theme } = useTheme();

  const roomSize = location.state?.roomSize || 4;
  const isOffline = location.state?.offline || false;
  const isOnlineMode = location.state?.online && !isOffline;

  const me = useMemo(() => nickname || 'Player', [nickname]);
  const botCount = isOffline ? roomSize - 1 : 0;

  const [roomData, setRoomData] = useState(null);

  const playerIds = useMemo(() => {
    if (isOffline) {
      return [me, ...Array.from({ length: botCount }, (_, i) => `Bot${i + 1}`)];
    }
    if (roomData?.players?.length >= roomSize) {
      return roomData.players.map(p => p.nick);
    }
    return null;
  }, [isOffline, me, botCount, roomData, roomSize]);

  const [gameStarted, setGameStarted] = useState(isOffline);
  const [waiting, setWaiting] = useState(!isOffline);
  const [state, setState] = useState(null);
  const [pickColorFor, setPickColorFor] = useState(null);
  const [lastAction, setLastAction] = useState(null);

  const dropZoneRef = useRef(null);

  useEffect(() => {
    if (isOffline && playerIds) {
      setState(createGame(playerIds));
      setGameStarted(true);
    }
  }, [isOffline, playerIds]);

  useEffect(() => {
    if (!isOnlineMode) return;
    const unsub = subscribeRoom(roomId, (room) => {
      setRoomData(room);
      if (room.players.length >= roomSize) {
        setWaiting(false);
        setGameStarted(true);
        if (room.gameState) {
          setState(room.gameState);
        } else if (!state) {
          const players = room.players.map(p => p.nick);
          if (room.players[0]?.id === user?.id) {
            const newState = createGame(players);
            updateGameState(roomId, newState);
            setState(newState);
          }
        }
      }
    });
    const rooms = getRooms();
    if (rooms[roomId]) {
      setRoomData(rooms[roomId]);
      const room = rooms[roomId];
      if (room.players.length >= roomSize) {
        setWaiting(false);
        setGameStarted(true);
        if (room.gameState) setState(room.gameState);
      }
    }
    return unsub;
  }, [isOnlineMode, roomId, roomSize, user?.id]);

  useEffect(() => {
    if (!state || state.winner) return;
    if (!isOffline) return;
    const turnId = state.players[state.turn];
    if (turnId === me) return;
    const delay = 750 + Math.random() * 500;
    const id = setTimeout(() => {
      const action = pickAiMove(state, turnId);
      const newState = applyAction(state, action);
      setLastAction({ playerId: turnId, type: action.type });
      setState(newState);
    }, delay);
    return () => clearTimeout(id);
  }, [state, me, isOffline]);

  useEffect(() => {
    if (state?.winner === me) addPoints(50);
  }, [state?.winner, me, addPoints]);

  function playCard(card) {
    if (!state || state.players[state.turn] !== me) return;
    const top = state.discard[state.discard.length - 1];
    if (!canPlay(card, top, state.currentColor)) return;
    if (card.value === 'wild' || card.value === 'wild4') {
      setPickColorFor(card);
      return;
    }
    const newState = applyAction(state, { type: 'play', playerId: me, cardId: card.id });
    setLastAction({ playerId: me, type: 'play', card });
    if (isOnlineMode) updateGameState(roomId, newState);
    setState(newState);
  }

  function confirmColor(color) {
    if (!pickColorFor) return;
    const card = pickColorFor;
    setPickColorFor(null);
    const newState = applyAction(state, {
      type: 'play', playerId: me, cardId: card.id, chosenColor: color,
    });
    setLastAction({ playerId: me, type: 'wild', color });
    if (isOnlineMode) updateGameState(roomId, newState);
    setState(newState);
  }

  function drawCard() {
    if (!state || state.players[state.turn] !== me || state.winner) return;
    const newState = applyAction(state, { type: 'draw', playerId: me });
    setLastAction({ playerId: me, type: 'draw' });
    if (isOnlineMode) updateGameState(roomId, newState);
    setState(newState);
  }

  function handleLeave() {
    if (isOnlineMode) leaveRoom(roomId, user?.id);
    nav('/lobby', { replace: true });
  }

  function restartGame() {
    if (!playerIds) return;
    const newState = createGame(playerIds);
    setState(newState);
    setLastAction(null);
    if (isOnlineMode) updateGameState(roomId, newState);
  }

  const top = state?.discard[state.discard.length - 1];
  const myTurn = state?.players[state.turn] === me;
  const myHand = state?.hands[me] || [];
  const neon = tier === 'neon';
  const opponents = state?.players.filter(p => p !== me) || [];

  const directionLabel = state
    ? (state.direction === 1 ? t('game.directionCW') : t('game.directionCCW'))
    : '';

  const GLOW_COLORS = {
    red: '#E63946', yellow: '#FFD166', green: '#06D6A0', blue: '#118AB2',
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="absolute inset-0 flex flex-col select-none"
      style={{ overflow: 'hidden' }}
    >
      {/* ── Top bar ── */}
      <header className="flex items-center justify-between px-2 py-1.5 md:px-4 md:py-3 z-10 flex-shrink-0">
        <motion.button
          whileHover={{ scale: 1.05, x: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleLeave}
          className="btn-ghost text-xs flex items-center gap-1"
          style={{ padding: '6px 10px' }}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {t('game.leave')}
        </motion.button>

        <div className="flex items-center gap-1.5">
          {isOffline
            ? <span className="flex items-center gap-1 text-xs text-amber-400 glass rounded-full px-2 py-0.5">
                <WifiOff className="w-3 h-3" /> <span className="hidden xs:inline">Offline</span>
              </span>
            : <span className="flex items-center gap-1 text-xs text-emerald-400 glass rounded-full px-2 py-0.5">
                <Wifi className="w-3 h-3" /> <span className="hidden xs:inline">Online</span>
              </span>
          }
          {state && (
            <span className="text-xs text-white/40 glass px-2 py-0.5 rounded-full hidden sm:inline">
              {directionLabel}
            </span>
          )}
        </div>

        {state && (
          <motion.span
            key={state.turn}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${theme.badge}`}
            style={{ maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
          >
            {myTurn
              ? '⚡ ' + t('game.yourTurn')
              : '⏳ ' + state.players[state.turn]
            }
          </motion.span>
        )}
      </header>

      {/* ── Waiting overlay ── */}
      <AnimatePresence>
        {waiting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-40"
          >
            <motion.div
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="glass-strong rounded-3xl p-6 text-center mx-4 w-full max-w-xs"
            >
              <motion.div
                className="w-14 h-14 rounded-full mx-auto mb-3 flex items-center justify-center
                  bg-gradient-to-br from-neon-pink to-neon-cyan"
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              >
                <Wifi className="w-7 h-7 text-black" />
              </motion.div>
              <h3 className="font-display font-black text-xl mb-1">{t('game.waiting')}</h3>
              <p className="text-white/50 text-sm mb-3">
                {t('game.waitingPlayers', {
                  current: roomData?.players?.length || 1,
                  total: roomSize,
                })}
              </p>
              <div className="flex gap-1 justify-center mb-3">
                {Array.from({ length: roomSize }).map((_, i) => (
                  <motion.div
                    key={i}
                    className={`h-1.5 w-7 rounded-full ${
                      i < (roomData?.players?.length || 1)
                        ? `bg-gradient-to-r ${theme.accent}`
                        : 'bg-white/10'
                    }`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: i * 0.1 }}
                  />
                ))}
              </div>
              {roomData?.players?.map(p => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-xs text-white/60 flex items-center justify-center gap-1 mt-1"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  {p.nick}
                </motion.div>
              ))}
              <button onClick={handleLeave} className="mt-4 btn-ghost text-xs">
                {t('game.cancel')}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Main game area ── */}
      {gameStarted && state && (
        <>
          {/* Opponents row */}
          <div className="flex justify-around items-start px-2 flex-wrap gap-1 flex-shrink-0">
            {opponents.map((id) => (
              <OpponentBar
                key={id}
                id={id}
                handCount={(state.hands[id] || []).length}
                active={state.players[state.turn] === id}
                neon={neon}
                lastAction={lastAction?.playerId === id ? lastAction : null}
              />
            ))}
          </div>

          {/* Center table */}
          <div className="flex-1 flex items-center justify-center gap-4 md:gap-8 relative min-h-0">
            {/* Draw pile */}
            <div className="flex flex-col items-center gap-1">
              <motion.button
                whileHover={{ scale: 1.08, y: -4 }}
                whileTap={{ scale: 0.92 }}
                onClick={drawCard}
                disabled={!myTurn}
                className="disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <UnoCard faceDown size="md" neon={neon} />
              </motion.button>
              <p className="text-center text-xs text-white/50 leading-tight">{t('game.draw')}</p>
              <p className="text-xs text-white/30">
                {t('game.deckCount', { count: state.deck.length })}
              </p>
            </div>

            {/* Discard pile */}
            <div className="flex flex-col items-center gap-1">
              <div
                ref={dropZoneRef}
                className={`relative rounded-2xl border-2 border-dashed
                            flex items-center justify-center transition-colors
                            ${myTurn ? 'border-white/40' : 'border-white/10'}`}
                style={{ width: 90, height: 132 }}
              >
                <AnimatePresence mode="popLayout">
                  <motion.div
                    key={top.id}
                    initial={{ scale: 0.4, opacity: 0, rotate: -30, y: -24 }}
                    animate={{ scale: 1, opacity: 1, rotate: (Math.random() - 0.5) * 14, y: 0 }}
                    exit={{ scale: 0.6, opacity: 0, y: 16 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                    className="absolute"
                  >
                    <UnoCard
                      card={top.color === 'wild' ? { ...top, color: state.currentColor } : top}
                      size="md"
                      neon={neon}
                    />
                  </motion.div>
                </AnimatePresence>
                {/* Color glow */}
                <span
                  className="absolute -inset-2 rounded-2xl pointer-events-none"
                  style={{
                    boxShadow: `0 0 28px ${GLOW_COLORS[state.currentColor] || '#a855f7'}`,
                    opacity: neon ? 0.75 : 0.35,
                  }}
                />
              </div>
              <p className="text-xs text-white/40 capitalize">{state.currentColor}</p>
            </div>
          </div>

          {/* Player hand */}
          <PlayerHand
            cards={myHand}
            canPlay={(c) => canPlay(c, top, state.currentColor)}
            onPlay={playCard}
            dropZoneRef={dropZoneRef}
            neon={neon}
            disabled={!myTurn}
          />

          {/* UNO! shout */}
          <AnimatePresence>
            {myHand.length === 1 && !state.winner && (
              <motion.div
                initial={{ scale: 0, rotate: -20, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 340, damping: 16 }}
                className="absolute top-1/3 left-1/2 -translate-x-1/2 pointer-events-none z-20"
              >
                <motion.span
                  className="font-display font-black text-6xl md:text-8xl
                    bg-gradient-to-r from-neon-pink via-neon-purple to-neon-cyan
                    bg-clip-text text-transparent"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 0.5, repeat: 3 }}
                  style={{ filter: 'drop-shadow(0 0 20px #ff2e97)', display: 'block' }}
                >
                  {t('game.uno')}
                </motion.span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Win / Lose overlay */}
          <AnimatePresence>
            {state.winner && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4"
              >
                <motion.div
                  initial={{ scale: 0.5, y: 60 }}
                  animate={{ scale: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                  className="glass-strong rounded-3xl px-6 py-6 text-center w-full max-w-xs relative overflow-hidden"
                >
                  {state.winner === me ? (
                    <>
                      <motion.div
                        animate={{ rotate: [0, -10, 10, -10, 0], scale: [1, 1.2, 1] }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                      >
                        <Trophy className="w-14 h-14 mx-auto mb-2 text-yellow-400" />
                      </motion.div>
                      <motion.h2
                        className="font-display text-3xl font-black mb-1 bg-gradient-to-r from-yellow-400 to-amber-300 bg-clip-text text-transparent"
                        animate={{ scale: [0.8, 1.05, 1] }}
                        transition={{ duration: 0.4, delay: 0.3 }}
                      >
                        {t('game.win')}
                      </motion.h2>
                      <motion.p
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="text-white/60 text-sm mb-1"
                      >
                        {t('game.pointsAdded')}
                      </motion.p>
                    </>
                  ) : (
                    <>
                      <Frown className="w-12 h-12 mx-auto mb-2 text-white/40" />
                      <h2 className="font-display text-3xl font-black mb-1 text-white/80">
                        {t('game.lose')}
                      </h2>
                      <p className="text-white/50 mb-1 text-sm">
                        {t('game.wonBy', { name: state.winner })}
                      </p>
                    </>
                  )}

                  {/* Confetti */}
                  {state.winner === me && (
                    <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
                      {Array.from({ length: 22 }).map((_, i) => (
                        <motion.div
                          key={i}
                          className="absolute w-2 h-2 rounded-full"
                          style={{
                            background: ['#ff2e97','#00f0ff','#ffd166','#06d6a0','#a855f7'][i % 5],
                            left: `${Math.random() * 100}%`,
                            top: '-10px',
                          }}
                          animate={{
                            y: ['0%', '115%'],
                            x: [0, (Math.random() - 0.5) * 70],
                            rotate: [0, 360 * (Math.random() > 0.5 ? 1 : -1)],
                            opacity: [1, 0],
                          }}
                          transition={{
                            duration: 1.4 + Math.random(),
                            delay: Math.random() * 0.5,
                            ease: 'easeIn',
                          }}
                        />
                      ))}
                    </div>
                  )}

                  <div className="flex gap-2 justify-center mt-4">
                    <motion.button
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={restartGame}
                      className="btn-primary text-sm"
                    >
                      🔄 {t('game.playAgain')}
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={handleLeave}
                      className="btn-ghost text-sm"
                    >
                      {t('common.back')}
                    </motion.button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}

      <ColorPicker
        open={!!pickColorFor}
        onPick={confirmColor}
        onCancel={() => setPickColorFor(null)}
      />
    </motion.div>
  );
}

// ── Opponent bar ──────────────────────────────────────────────────────────────
function OpponentBar({ id, handCount, active, neon, lastAction }) {
  return (
    <motion.div
      animate={{ scale: active ? 1.04 : 1, opacity: active ? 1 : 0.6 }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      className="flex flex-col items-center gap-1"
    >
      <div className={`flex items-center gap-1.5 glass rounded-full px-2 py-1 ${active ? 'ring-1 ring-neon-cyan/50' : ''}`}>
        <motion.span
          className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-emerald-400' : 'bg-white/20'}`}
          animate={active ? { scale: [1, 1.5, 1] } : {}}
          transition={{ duration: 0.8, repeat: active ? Infinity : 0 }}
        />
        <span className="text-xs font-semibold max-w-16 truncate">{id}</span>
        <span className="text-xs text-white/50">· {handCount}</span>
        <AnimatePresence>
          {lastAction && (
            <motion.span
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="text-xs text-neon-cyan"
            >
              {lastAction.type === 'draw' ? '📤' : '🃏'}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Mini face-down cards fan */}
      <div className="flex relative" style={{ height: 26 }}>
        {Array.from({ length: Math.min(handCount, 7) }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ y: -14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: i * 0.03, type: 'spring', stiffness: 450, damping: 30 }}
            style={{
              position: 'absolute',
              left: i * 10,
              transform: `rotate(${(i - Math.min(handCount, 7) / 2) * 5}deg)`,
              zIndex: i,
            }}
          >
            <UnoCard faceDown size="xs" neon={neon} />
          </motion.div>
        ))}
        {/* spacer */}
        <div style={{ width: Math.min(handCount, 7) * 10 + 38, height: 1 }} />
      </div>
    </motion.div>
  );
}

/**
 * MultiplayerStore — BroadcastChannel + localStorage orqali
 * haqiqiy online oynash simulyatsiyasi.
 * 
 * Bir brauzer tabda ochilsa haqiqiy real-time multiplayer kabi ishlaydi.
 * Turli qurilmalar uchun Socket.io server kerak — shu fayl socket.io ga
 * osongina almashtirish uchun tayyor interfeys beradi.
 */

import { nanoid } from 'nanoid';

const ROOMS_KEY = 'uno_rooms_v2';
const CHANNEL_NAME = 'uno_multiplayer';

// BroadcastChannel (xuddi WebSocket kabi, lekin localhost da ishlaydi)
let channel = null;
try {
  channel = new BroadcastChannel(CHANNEL_NAME);
} catch {
  channel = null;
}

/** Barcha xonalar ro'yxatini olish */
export function getRooms() {
  try {
    return JSON.parse(localStorage.getItem(ROOMS_KEY) || '{}');
  } catch {
    return {};
  }
}

/** Xonani saqlash */
function saveRooms(rooms) {
  localStorage.setItem(ROOMS_KEY, JSON.stringify(rooms));
  // Broadcast qilamiz — boshqa tablar ko'rsin
  channel?.postMessage({ type: 'ROOMS_UPDATED', rooms });
}

/** Yangi xona yaratish */
export function createRoom({ size, nickname, userId }) {
  const rooms = getRooms();
  const roomId = nanoid(8);
  rooms[roomId] = {
    id: roomId,
    size,
    players: [{ id: userId, nick: nickname, ready: false }],
    state: 'waiting', // waiting | playing | done
    gameState: null,
    createdAt: Date.now(),
    ping: Math.floor(Math.random() * 40) + 15,
  };
  saveRooms(rooms);
  return roomId;
}

/** Xonaga qo'shilish */
export function joinRoom(roomId, { nickname, userId }) {
  const rooms = getRooms();
  const room = rooms[roomId];
  if (!room) return { ok: false, reason: 'not_found' };
  if (room.state !== 'waiting') return { ok: false, reason: 'already_started' };
  if (room.players.length >= room.size) return { ok: false, reason: 'full' };
  if (room.players.find(p => p.id === userId)) return { ok: true }; // allaqachon bor
  room.players.push({ id: userId, nick: nickname, ready: false });
  saveRooms(rooms);
  return { ok: true };
}

/** O'yinchi chiqib ketishi */
export function leaveRoom(roomId, userId) {
  const rooms = getRooms();
  const room = rooms[roomId];
  if (!room) return;
  room.players = room.players.filter(p => p.id !== userId);
  if (room.players.length === 0) {
    delete rooms[roomId];
  }
  saveRooms(rooms);
}

/** Ready toggle */
export function toggleReady(roomId, userId) {
  const rooms = getRooms();
  const room = rooms[roomId];
  if (!room) return;
  const p = room.players.find(p => p.id === userId);
  if (p) p.ready = !p.ready;
  saveRooms(rooms);
}

/** Game state yangilash */
export function updateGameState(roomId, gameState) {
  const rooms = getRooms();
  const room = rooms[roomId];
  if (!room) return;
  room.gameState = gameState;
  room.state = gameState.winner ? 'done' : 'playing';
  saveRooms(rooms);
}

/** Xona subscribe qilish */
export function subscribeRoom(roomId, callback) {
  const handler = (evt) => {
    if (evt.type === 'storage' && evt.key === ROOMS_KEY) {
      try {
        const rooms = JSON.parse(evt.newValue || '{}');
        if (rooms[roomId]) callback(rooms[roomId]);
      } catch { /* noop */ }
    }
    if (evt.data?.type === 'ROOMS_UPDATED') {
      const rooms = evt.data.rooms;
      if (rooms[roomId]) callback(rooms[roomId]);
    }
  };
  window.addEventListener('storage', handler);
  channel?.addEventListener('message', handler);
  return () => {
    window.removeEventListener('storage', handler);
    channel?.removeEventListener('message', handler);
  };
}

/** Eski xonalarni tozalash (10 daqiqadan eski) */
export function cleanupOldRooms() {
  const rooms = getRooms();
  const now = Date.now();
  let changed = false;
  for (const id of Object.keys(rooms)) {
    if (now - rooms[id].createdAt > 10 * 60 * 1000) {
      delete rooms[id];
      changed = true;
    }
  }
  if (changed) saveRooms(rooms);
}

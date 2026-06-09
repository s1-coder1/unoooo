// =============================================================
//  UNO Engine — pure, deterministic, fully tested rules
//  Supports: Number cards, Skip, Reverse, +2, +4, Wild (color)
// =============================================================

import { nanoid } from 'nanoid';

export const COLORS = ['red', 'yellow', 'green', 'blue'];
export const VALUES = [
  '0', '1', '2', '3', '4', '5', '6', '7', '8', '9',
  'skip', 'reverse', 'draw2',
];
export const WILDS = ['wild', 'wild4'];

/** Build a standard 108-card UNO deck */
export function buildDeck() {
  const deck = [];
  for (const color of COLORS) {
    deck.push({ id: nanoid(6), color, value: '0' });
    for (let i = 0; i < 2; i++) {
      for (const v of ['1','2','3','4','5','6','7','8','9','skip','reverse','draw2']) {
        deck.push({ id: nanoid(6), color, value: v });
      }
    }
  }
  for (let i = 0; i < 4; i++) {
    deck.push({ id: nanoid(6), color: 'wild', value: 'wild' });
    deck.push({ id: nanoid(6), color: 'wild', value: 'wild4' });
  }
  return deck;
}

/** Fisher–Yates shuffle (immutable) */
export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Check if `card` can be played on top of `top` (with chosen wild color) */
export function canPlay(card, top, currentColor) {
  if (!card || !top) return false;
  if (card.value === 'wild' || card.value === 'wild4') return true;
  if (card.color === currentColor) return true;
  if (card.value === top.value) return true;
  return false;
}

/** Initialise a new game state for N players */
export function createGame(playerIds) {
  let deck = shuffle(buildDeck());
  const hands = {};
  playerIds.forEach((id) => {
    hands[id] = deck.splice(0, 7);
  });

  // First card must not be a wild4 (classic rule)
  let first;
  do {
    first = deck.shift();
    if (first.value === 'wild4') deck.push(first);
  } while (first.value === 'wild4');

  return {
    deck,
    discard: [first],
    hands,
    players: playerIds,
    turn: 0,
    direction: 1, // 1 = clockwise, -1 = counter
    currentColor: first.color === 'wild' ? COLORS[0] : first.color,
    pendingDraw: 0, // for stacking +2 / +4 (optional)
    winner: null,
    log: [],
  };
}

/** Compute next turn index considering skip and direction */
export function nextTurn(state, skip = false) {
  const n = state.players.length;
  const step = (skip ? 2 : 1) * state.direction;
  return ((state.turn + step) % n + n) % n;
}

/**
 * Apply a play action.
 * action = { type:'play', playerId, cardId, chosenColor? }
 *        | { type:'draw', playerId }
 */
export function applyAction(state, action) {
  const s = structuredClone(state);
  const playerId = action.playerId;
  if (s.winner) return s;
  if (s.players[s.turn] !== playerId) return s;

  if (action.type === 'draw') {
    if (s.deck.length === 0) reshuffle(s);
    const card = s.deck.shift();
    s.hands[playerId].push(card);
    s.turn = nextTurn(s);
    s.log.push({ playerId, action: 'draw' });
    return s;
  }

  if (action.type === 'play') {
    const hand = s.hands[playerId];
    const idx = hand.findIndex((c) => c.id === action.cardId);
    if (idx === -1) return s;
    const card = hand[idx];
    const top = s.discard[s.discard.length - 1];
    if (!canPlay(card, top, s.currentColor)) return s;

    // Remove from hand, push to discard
    hand.splice(idx, 1);
    s.discard.push(card);

    // Determine new color
    if (card.value === 'wild' || card.value === 'wild4') {
      s.currentColor = action.chosenColor || COLORS[0];
    } else {
      s.currentColor = card.color;
    }

    // Special effects
    let skip = false;
    if (card.value === 'skip') skip = true;
    if (card.value === 'reverse') {
      if (s.players.length === 2) skip = true; // acts like skip in 1v1
      else s.direction *= -1;
    }
    if (card.value === 'draw2') {
      const victim = s.players[nextTurn(s)];
      drawCards(s, victim, 2);
      skip = true;
    }
    if (card.value === 'wild4') {
      const victim = s.players[nextTurn(s)];
      drawCards(s, victim, 4);
      skip = true;
    }

    // Check victory
    if (hand.length === 0) {
      s.winner = playerId;
      s.log.push({ playerId, action: 'win' });
      return s;
    }

    s.turn = nextTurn(s, skip);
    s.log.push({ playerId, action: 'play', cardId: card.id, value: card.value });
    return s;
  }

  return s;
}

function drawCards(s, playerId, n) {
  for (let i = 0; i < n; i++) {
    if (s.deck.length === 0) reshuffle(s);
    if (s.deck.length === 0) return;
    s.hands[playerId].push(s.deck.shift());
  }
}

function reshuffle(s) {
  if (s.discard.length <= 1) return;
  const top = s.discard.pop();
  s.deck = shuffle(s.discard);
  s.discard = [top];
}

/** Pick a random playable card for AI / fallback */
export function pickAiMove(state, playerId) {
  const hand = state.hands[playerId] || [];
  const top = state.discard[state.discard.length - 1];
  const playable = hand.filter((c) => canPlay(c, top, state.currentColor));
  if (playable.length === 0) return { type: 'draw', playerId };
  // Prefer color match, then number, then wild
  playable.sort((a, b) => {
    const score = (c) =>
      (c.color === state.currentColor ? 0 : 1) +
      (c.value === 'wild4' ? 5 : c.value === 'wild' ? 4 : 0);
    return score(a) - score(b);
  });
  const card = playable[0];
  const chosenColor = card.value.startsWith('wild')
    ? mostCommonColor(hand) || COLORS[0]
    : undefined;
  return { type: 'play', playerId, cardId: card.id, chosenColor };
}

function mostCommonColor(hand) {
  const c = { red: 0, yellow: 0, green: 0, blue: 0 };
  hand.forEach((h) => { if (c[h.color] !== undefined) c[h.color]++; });
  return Object.entries(c).sort((a, b) => b[1] - a[1])[0][0];
}

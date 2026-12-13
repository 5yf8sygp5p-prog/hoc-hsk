import { initializeApp, getApps } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import {
  deleteDoc,
  doc,
  getDoc,
  getFirestore,
  limit,
  collection,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
} from 'firebase/firestore';
import { getSavedFirebaseConfig } from './firebaseAuth';

const APP_NAME = 'hsk1-oauth'; // shared with OAuth sign-in so the auth session is reused
const BASE_ELO = 1000;
const ROOM_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function isFirestoreConfigured() {
  const cfg = getSavedFirebaseConfig();
  return Boolean(cfg && cfg.projectId);
}

function getApp() {
  const cfg = getSavedFirebaseConfig();
  if (!cfg || !cfg.projectId) throw new Error('NO_FIREBASE_CONFIG');
  return getApps().find((a) => a.name === APP_NAME) || initializeApp(cfg, APP_NAME);
}

function getDb() {
  return getFirestore(getApp());
}

/** Resolves the Firebase uid (re-using Google/Facebook sign-in, otherwise anonymous). */
export async function ensureFirebaseUser() {
  const auth = getAuth(getApp());
  if (auth.currentUser) return auth.currentUser;
  const existing = await new Promise((resolve) => {
    const off = onAuthStateChanged(auth, (u) => {
      off();
      resolve(u);
    });
  });
  if (existing) return existing;
  const cred = await signInAnonymously(auth);
  return cred.user;
}

export function getMonthKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

// ------------------------------------------------------------------
// Leaderboard
// ------------------------------------------------------------------
export function subscribeLeaderboard(onData, onError, monthKey = getMonthKey()) {
  let unsub = () => {};
  try {
    const db = getDb();
    const q = query(
      collection(db, 'leaderboards', monthKey, 'players'),
      orderBy('elo', 'desc'),
      limit(5)
    );
    unsub = onSnapshot(
      q,
      (snap) => onData(snap.docs.map((d) => d.data())),
      (err) => onError?.(err)
    );
  } catch (err) {
    onError?.(err);
  }
  return () => unsub();
}

/** Updates Elo / wins / matches for the signed-in player (monthly leaderboard). */
export async function recordMatchResult({ nickname, heroId, won, isPvp = false }) {
  const user = await ensureFirebaseUser();
  const db = getDb();
  const ref = doc(db, 'leaderboards', getMonthKey(), 'players', user.uid);
  const delta = won ? (isPvp ? 30 : 18) : isPvp ? -15 : -8;
  const safeName = String(nickname || 'Player').slice(0, 24) || 'Player';

  return runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists()) {
      const elo = Math.max(0, BASE_ELO + delta);
      tx.set(ref, {
        uid: user.uid,
        nickname: safeName,
        heroId,
        elo,
        wins: won ? 1 : 0,
        matches: 1,
        updatedAt: serverTimestamp(),
      });
      return { elo, delta };
    }
    const cur = snap.data();
    const elo = Math.min(5000, Math.max(0, cur.elo + delta));
    tx.update(ref, {
      uid: user.uid,
      nickname: safeName,
      heroId,
      elo,
      wins: cur.wins + (won ? 1 : 0),
      matches: cur.matches + 1,
      updatedAt: serverTimestamp(),
    });
    return { elo, delta: elo - cur.elo };
  });
}

// ------------------------------------------------------------------
// 1v1 rooms
// ------------------------------------------------------------------
function randomCode() {
  let out = '';
  for (let i = 0; i < 6; i += 1) {
    out += ROOM_CODE_CHARS[Math.floor(Math.random() * ROOM_CODE_CHARS.length)];
  }
  return out;
}

function pickQuestionIds(words, count = 15) {
  const ids = words.map((w) => w.id);
  for (let i = ids.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids.slice(0, Math.min(Math.max(count, 15), 20, ids.length));
}

export async function createRoom({ nickname, heroId, words, questionCount = 15 }) {
  const user = await ensureFirebaseUser();
  const db = getDb();
  const questionIds = pickQuestionIds(words, questionCount);
  if (questionIds.length < 15) throw new Error('NOT_ENOUGH_WORDS');

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = randomCode();
    const ref = doc(db, 'rooms', code);
    const exists = await getDoc(ref).then((s) => s.exists()).catch(() => false);
    if (exists) continue;
    await setDoc(ref, {
      hostId: user.uid,
      hostName: String(nickname || 'Player').slice(0, 24) || 'Player',
      hostHero: heroId,
      guestId: null,
      guestName: null,
      guestHero: null,
      status: 'waiting',
      questionIds,
      hp: { host: 100, guest: 100 },
      attacks: { host: 0, guest: 0 },
      correct: { host: 0, guest: 0 },
      done: { host: false, guest: false },
      winner: null,
      createdAt: Timestamp.now(),
    });
    return { code, role: 'host', uid: user.uid };
  }
  throw new Error('ROOM_CODE_COLLISION');
}

export async function joinRoom({ code, nickname, heroId }) {
  const user = await ensureFirebaseUser();
  const db = getDb();
  const clean = String(code || '').trim().toUpperCase();
  const ref = doc(db, 'rooms', clean);

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists()) throw new Error('ROOM_NOT_FOUND');
    const room = snap.data();
    if (room.hostId === user.uid) throw new Error('OWN_ROOM');
    if (room.guestId || room.status !== 'waiting') throw new Error('ROOM_FULL');
    tx.update(ref, {
      guestId: user.uid,
      guestName: String(nickname || 'Player').slice(0, 24) || 'Player',
      guestHero: heroId,
      status: 'playing',
    });
  });
  return { code: clean, role: 'guest', uid: user.uid };
}

export function subscribeRoom(code, onData, onError) {
  let unsub = () => {};
  try {
    unsub = onSnapshot(
      doc(getDb(), 'rooms', code),
      (snap) => onData(snap.exists() ? snap.data() : null),
      (err) => onError?.(err)
    );
  } catch (err) {
    onError?.(err);
  }
  return () => unsub();
}

export async function cancelRoom(code) {
  try {
    await deleteDoc(doc(getDb(), 'rooms', code));
  } catch {
    // ignore
  }
}

/** Correct answer: damage the opponent and bump counters atomically. */
export async function submitCorrectAnswer(code, role, damage) {
  const db = getDb();
  const ref = doc(db, 'rooms', code);
  const opp = role === 'host' ? 'guest' : 'host';
  return runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists()) return null;
    const r = snap.data();
    if (r.status !== 'playing') return r;
    const oppHp = Math.max(0, r.hp[opp] - damage);
    const next = {
      hp: { ...r.hp, [opp]: oppHp },
      attacks: { ...r.attacks, [role]: r.attacks[role] + 1 },
      correct: { ...r.correct, [role]: Math.min(20, r.correct[role] + 1) },
    };
    if (oppHp <= 0) {
      next.status = 'finished';
      next.winner = role;
    }
    tx.update(ref, next);
    return { ...r, ...next };
  });
}

/** Called when a player has answered every question. Finishes the match when both are done. */
export async function submitDone(code, role) {
  const db = getDb();
  const ref = doc(db, 'rooms', code);
  return runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists()) return null;
    const r = snap.data();
    if (r.status !== 'playing') return r;
    const done = { ...r.done, [role]: true };
    const next = { done };
    if (done.host && done.guest) {
      next.status = 'finished';
      if (r.hp.host !== r.hp.guest) next.winner = r.hp.host > r.hp.guest ? 'host' : 'guest';
      else if (r.correct.host !== r.correct.guest)
        next.winner = r.correct.host > r.correct.guest ? 'host' : 'guest';
      else next.winner = 'draw';
    }
    tx.update(ref, next);
    return { ...r, ...next };
  });
}

import { STORAGE_KEY, getUnlockedSkinIds } from './skinsAndProgress.js';

export const AUTH_STORAGE_KEY = 'hsk1_ppg_auth_v1';
export const ACCOUNTS_REGISTRY_KEY = 'hsk1_ppg_accounts_registry_v1';

const AVATAR_PALETTE = [
  '#10B981',
  '#0D9488',
  '#3B82F6',
  '#6366F1',
  '#8B5CF6',
  '#EC4899',
  '#F59E0B',
  '#EF4444',
];

function hashString(str) {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

function slugifyText(text) {
  if (typeof text !== 'string') return '';
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
}

export function getAvatarColor(seed = '') {
  const safeSeed = String(seed || 'hsk1');
  let sum = 0;
  for (let i = 0; i < safeSeed.length; i += 1) {
    sum = (sum * 31 + safeSeed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTE[sum % AVATAR_PALETTE.length];
}

export function getAvatarInitial(nickname = '') {
  const trimmed = String(nickname || '').trim();
  if (!trimmed) return 'H';
  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return trimmed.slice(0, 2).toUpperCase();
}

function normalizeProvider(provider) {
  if (provider === 'facebook') return 'facebook';
  if (provider === 'account') return 'account';
  return 'google';
}

function buildAccountId(provider, nickname, email) {
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const identitySource = normalizedEmail || nickname.trim().toLowerCase();
  const slug = slugifyText(identitySource) || 'user';
  const hash = hashString(`${provider}:${identitySource}`);
  return `${provider}_${slug}_${hash}`;
}

function normalizeUser(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const nickname = typeof raw.nickname === 'string' ? raw.nickname.trim() : '';
  if (!nickname) return null;

  const provider = normalizeProvider(raw.provider);
  const email = typeof raw.email === 'string' ? raw.email.trim() : '';
  const id =
    typeof raw.id === 'string' && raw.id.trim()
      ? raw.id.trim()
      : buildAccountId(provider, nickname, email);

  const createdAt =
    typeof raw.createdAt === 'string' && raw.createdAt.trim()
      ? raw.createdAt
      : new Date().toISOString();

  const avatarColor =
    typeof raw.avatarColor === 'string' && raw.avatarColor.trim()
      ? raw.avatarColor
      : getAvatarColor(id || nickname);

  return {
    id,
    provider,
    nickname,
    email,
    photoURL: typeof raw.photoURL === 'string' ? raw.photoURL : '',
    avatarColor,
    createdAt,
  };
}

export function loadSavedAccounts() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(ACCOUNTS_REGISTRY_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function upsertAccountRegistry(userRecord, passwordHash = null) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const list = loadSavedAccounts();
    const idx = list.findIndex((a) => a.id === userRecord.id);
    const entry = {
      ...userRecord,
      passwordHash: passwordHash ?? (idx >= 0 ? list[idx].passwordHash || null : null),
      lastLoginAt: new Date().toISOString(),
    };
    if (idx >= 0) {
      list[idx] = entry;
    } else {
      list.unshift(entry);
    }
    window.localStorage.setItem(ACCOUNTS_REGISTRY_KEY, JSON.stringify(list.slice(0, 12)));
  } catch {
    // Ignore storage errors
  }
}

export function registerAccountWithPassword({ usernameOrEmail, password, nickname, provider = 'account' }) {
  const cleanLogin = String(usernameOrEmail || '').trim().toLowerCase();
  const cleanNick = String(nickname || '').trim() || cleanLogin.split('@')[0];
  const cleanPass = String(password || '');

  if (!cleanLogin || cleanPass.length < 4) {
    throw new Error('INVALID_CREDENTIALS');
  }

  const list = loadSavedAccounts();
  const existing = list.find(
    (a) => (a.email || '').toLowerCase() === cleanLogin || a.nickname.toLowerCase() === cleanLogin
  );
  if (existing && existing.passwordHash) {
    throw new Error('ACCOUNT_EXISTS');
  }

  const passHash = hashString(`pw:${cleanLogin}:${cleanPass}`);
  const user = normalizeUser({
    provider,
    nickname: cleanNick,
    email: cleanLogin,
  });

  upsertAccountRegistry(user, passHash);
  saveUser(user);
  return user;
}

export function signInWithPassword({ usernameOrEmail, password }) {
  const cleanLogin = String(usernameOrEmail || '').trim().toLowerCase();
  const cleanPass = String(password || '');
  const list = loadSavedAccounts();

  const match = list.find(
    (a) =>
      (a.email || '').toLowerCase() === cleanLogin ||
      a.nickname.toLowerCase() === cleanLogin
  );

  if (!match) {
    throw new Error('ACCOUNT_NOT_FOUND');
  }

  if (match.passwordHash) {
    const expected = hashString(`pw:${(match.email || cleanLogin).toLowerCase()}:${cleanPass}`);
    if (expected !== match.passwordHash) {
      throw new Error('WRONG_PASSWORD');
    }
  }

  const user = normalizeUser(match);
  upsertAccountRegistry(user, match.passwordHash);
  saveUser(user);
  return user;
}

export function loadUser() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    return normalizeUser(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function saveUser(user) {
  const normalized = normalizeUser(user);
  if (!normalized) return null;

  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(normalized));
      upsertAccountRegistry(normalized);
    }
  } catch {
    // Ignore storage errors
  }
  return normalized;
}

export function logoutUser() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function updateNickname(user, newNickname) {
  const trimmed = typeof newNickname === 'string' ? newNickname.trim() : '';
  if (!trimmed) return normalizeUser(user);

  const base = user && typeof user === 'object' ? user : {};
  const updated = normalizeUser({
    ...base,
    nickname: trimmed,
  });

  if (updated) {
    saveUser(updated);
  }
  return updated;
}

export function getProgressStorageKey(user) {
  if (user && typeof user.id === 'string' && user.id.trim()) {
    return `${STORAGE_KEY}_${user.id.trim()}`;
  }
  return STORAGE_KEY;
}

export function exportProgressJson(user, progress) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return null;

  const safeProgress = progress && typeof progress === 'object' ? progress : {};
  const nicknameSlug = slugifyText(user?.nickname || 'khach') || 'khach';
  const filename = `hsk1-tien-do-${nicknameSlug}.json`;

  const payload = {
    app: 'hsk1-3d-battle',
    version: 1,
    exportedAt: new Date().toISOString(),
    user: user
      ? {
          id: user.id,
          provider: user.provider,
          nickname: user.nickname,
          email: user.email || '',
        }
      : null,
    progress: {
      checkInDays: Number.isInteger(safeProgress.checkInDays) ? safeProgress.checkInDays : 0,
      lastCheckInDate: safeProgress.lastCheckInDate || null,
      stars: Number.isFinite(safeProgress.stars) ? safeProgress.stars : 0,
      completedDays: Array.isArray(safeProgress.completedDays) ? safeProgress.completedDays : [],
      rewardedDays: Array.isArray(safeProgress.rewardedDays) ? safeProgress.rewardedDays : [],
      selectedSkinId: safeProgress.selectedSkinId || 'classic',
    },
  };

  const jsonString = JSON.stringify(payload, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);

  return filename;
}

export function parseImportedProgress(jsonText) {
  if (typeof jsonText !== 'string' || !jsonText.trim()) {
    throw new Error('Empty backup file.');
  }

  let parsed;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('Invalid JSON backup file.');
  }

  const candidate =
    parsed.progress && typeof parsed.progress === 'object' ? parsed.progress : parsed;

  const hasKnownFields =
    'checkInDays' in candidate ||
    'completedDays' in candidate ||
    'stars' in candidate ||
    'selectedSkinId' in candidate;

  if (!hasKnownFields) {
    throw new Error('Unrecognized HSK 1 progress file.');
  }

  const checkInDays = Math.max(0, Math.floor(Number(candidate.checkInDays ?? 0)));
  const stars = Math.max(0, Math.floor(Number(candidate.stars ?? 0)));
  const completedDays = Array.isArray(candidate.completedDays)
    ? Array.from(
        new Set(
          candidate.completedDays
            .map((d) => Number(d))
            .filter((d) => Number.isInteger(d) && d >= 1 && d <= 15)
        )
      ).sort((a, b) => a - b)
    : [];

  const unlocked = getUnlockedSkinIds(checkInDays);
  const selectedSkinId =
    typeof candidate.selectedSkinId === 'string' && unlocked.includes(candidate.selectedSkinId)
      ? candidate.selectedSkinId
      : 'classic';

  return {
    checkInDays,
    lastCheckInDate:
      typeof candidate.lastCheckInDate === 'string' ? candidate.lastCheckInDate : null,
    stars,
    completedDays,
    rewardedDays: [...completedDays],
    selectedSkinId,
  };
}

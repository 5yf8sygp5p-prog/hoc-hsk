import { STORAGE_KEY, getUnlockedSkinIds } from './skinsAndProgress.js';

export const AUTH_STORAGE_KEY = 'hsk1_ppg_auth_v1';

const AVATAR_PALETTE = [
  '#10B981', // Emerald
  '#0D9488', // Teal
  '#3B82F6', // Blue
  '#6366F1', // Indigo
  '#8B5CF6', // Violet
  '#EC4899', // Pink
  '#F59E0B', // Amber
  '#EF4444', // Red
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
  return provider === 'facebook' ? 'facebook' : 'google';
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
    avatarColor,
    createdAt,
  };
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
    }
  } catch {
    // Ignore storage quota or private browsing errors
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
  const current = normalizeUser(user);
  if (!current) return null;

  const trimmed = typeof newNickname === 'string' ? newNickname.trim() : '';
  if (!trimmed) return current;

  return saveUser({
    ...current,
    nickname: trimmed.slice(0, 32),
  });
}

export function getProgressStorageKey(user) {
  if (user && typeof user.id === 'string' && user.id.trim()) {
    return `${STORAGE_KEY}_${user.id.trim()}`;
  }
  return STORAGE_KEY;
}

export function exportProgressJson(user, progress) {
  const safeNickname = slugifyText(user?.nickname || '') || 'khach';
  const filename = `hsk1-tien-do-${safeNickname}.json`;

  const payload = {
    version: 1,
    app: 'hsk1-3d-battle',
    exportedAt: new Date().toISOString(),
    account: user
      ? {
          id: user.id,
          provider: user.provider,
          nickname: user.nickname,
          email: user.email || '',
        }
      : null,
    progress: progress && typeof progress === 'object' ? progress : {},
  };

  const jsonString = JSON.stringify(payload, null, 2);

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return jsonString;
  }

  const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);

  return filename;
}

export function parseImportedProgress(jsonText) {
  if (typeof jsonText !== 'string' || !jsonText.trim()) {
    throw new Error('File sao lưu trống. Vui lòng chọn file .json hợp lệ.');
  }

  let parsed;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('File không đúng định dạng JSON. Vui lòng kiểm tra lại file sao lưu.');
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Nội dung file sao lưu không hợp lệ.');
  }

  const candidate =
    parsed.progress && typeof parsed.progress === 'object' && !Array.isArray(parsed.progress)
      ? parsed.progress
      : parsed;

  const knownKeys = [
    'checkInDays',
    'lastCheckInDate',
    'stars',
    'completedDays',
    'rewardedDays',
    'selectedSkinId',
  ];
  const hasKnownKey = knownKeys.some((key) => Object.prototype.hasOwnProperty.call(candidate, key));

  if (!hasKnownKey) {
    throw new Error(
      'File JSON này không chứa dữ liệu tiến độ HSK 1. Hãy chọn đúng file sao lưu đã tải từ ứng dụng.'
    );
  }

  const rawCheckInDays = Number(candidate.checkInDays);
  const checkInDays =
    Number.isInteger(rawCheckInDays) && rawCheckInDays >= 0 ? rawCheckInDays : 0;

  const rawStars = Number(candidate.stars);
  const stars = Number.isFinite(rawStars) && rawStars >= 0 ? Math.floor(rawStars) : 0;

  const completedDays = Array.isArray(candidate.completedDays)
    ? Array.from(
        new Set(
          candidate.completedDays
            .map((d) => Number(d))
            .filter((d) => Number.isInteger(d) && d >= 1 && d <= 15)
        )
      ).sort((a, b) => a - b)
    : [];

  const rewardedDays = Array.isArray(candidate.rewardedDays)
    ? Array.from(
        new Set(
          candidate.rewardedDays
            .map((d) => Number(d))
            .filter((d) => Number.isInteger(d) && d >= 1 && d <= 15)
        )
      ).sort((a, b) => a - b)
    : [...completedDays];

  const unlockedSkins = getUnlockedSkinIds(checkInDays);
  const selectedSkinId =
    typeof candidate.selectedSkinId === 'string' && unlockedSkins.includes(candidate.selectedSkinId)
      ? candidate.selectedSkinId
      : 'classic';

  const lastCheckInDate =
    typeof candidate.lastCheckInDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(candidate.lastCheckInDate)
      ? candidate.lastCheckInDate
      : null;

  return {
    checkInDays,
    lastCheckInDate,
    stars,
    completedDays,
    rewardedDays,
    selectedSkinId,
  };
}

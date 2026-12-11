import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  FacebookAuthProvider,
  signInWithPopup,
} from 'firebase/auth';

const FIREBASE_CONFIG_STORAGE_KEY = 'hsk1_ppg_firebase_cfg_v1';

export function getSavedFirebaseConfig() {
  // 1. Check Vite env variables first
  const envApiKey = import.meta.env?.VITE_FIREBASE_API_KEY;
  const envAuthDomain = import.meta.env?.VITE_FIREBASE_AUTH_DOMAIN;
  const envProjectId = import.meta.env?.VITE_FIREBASE_PROJECT_ID;
  if (envApiKey && envAuthDomain) {
    return {
      apiKey: envApiKey,
      authDomain: envAuthDomain,
      projectId: envProjectId || '',
      appId: import.meta.env?.VITE_FIREBASE_APP_ID || '',
    };
  }

  // 2. Check user-saved Firebase config in localStorage
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(FIREBASE_CONFIG_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.apiKey && parsed?.authDomain) {
      return parsed;
    }
  } catch {
    // Ignore parse errors
  }
  return null;
}

export function saveFirebaseConfigJson(rawText) {
  const text = String(rawText || '').trim();
  if (!text) {
    window.localStorage.removeItem(FIREBASE_CONFIG_STORAGE_KEY);
    return null;
  }
  // Extract apiKey, authDomain, projectId, appId even if user pastes JS snippet (`const firebaseConfig = { ... }`)
  const pick = (key) => {
    const m = text.match(new RegExp(`["']?${key}["']?\\s*:\\s*["']([^"']+)["']`));
    return m ? m[1].trim() : '';
  };
  const apiKey = pick('apiKey');
  const authDomain = pick('authDomain');
  const projectId = pick('projectId');
  const appId = pick('appId');

  if (!apiKey || !authDomain) {
    throw new Error('Missing apiKey or authDomain in Firebase config.');
  }

  const cfg = { apiKey, authDomain, projectId, appId };
  window.localStorage.setItem(FIREBASE_CONFIG_STORAGE_KEY, JSON.stringify(cfg));
  return cfg;
}

export function isRealOAuthConfigured() {
  return Boolean(getSavedFirebaseConfig());
}

export async function signInWithRealOAuth(providerName = 'google') {
  const cfg = getSavedFirebaseConfig();
  if (!cfg) {
    throw new Error('NO_FIREBASE_CONFIG');
  }

  const existing = getApps().find((a) => a.name === 'hsk1-oauth');
  const app = existing || initializeApp(cfg, 'hsk1-oauth');
  const auth = getAuth(app);

  const provider =
    providerName === 'facebook' ? new FacebookAuthProvider() : new GoogleAuthProvider();

  const result = await signInWithPopup(auth, provider);
  const fbUser = result.user;

  return {
    id: `${providerName}_${fbUser.uid}`,
    provider: providerName,
    nickname:
      fbUser.displayName ||
      (fbUser.email ? fbUser.email.split('@')[0] : 'HSK Learner'),
    email: fbUser.email || '',
    photoURL: fbUser.photoURL || '',
  };
}

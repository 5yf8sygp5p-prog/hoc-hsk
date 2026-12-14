// Appearance settings store: Theme Mode (light/dark), UI Style (modern/sketch/neo),
// Font Family (be-vietnam/itim/nunito/merriweather/system), and Font Size (sm/md/lg/xl).

const STORAGE_KEY = 'hsk1_appearance_v1';

export const DEFAULT_APPEARANCE = {
  themeMode: 'light', // 'light' | 'dark'
  uiStyle: 'modern', // 'modern' | 'sketch' | 'neo'
  fontFamily: 'be-vietnam', // 'be-vietnam' | 'itim' | 'nunito' | 'merriweather' | 'system'
  fontSize: 'md', // 'sm' | 'md' | 'lg' | 'xl'
};

const VALID_THEMES = new Set(['light', 'dark']);
const VALID_STYLES = new Set(['modern', 'sketch', 'neo']);
const VALID_FONTS = new Set(['be-vietnam', 'itim', 'nunito', 'merriweather', 'system']);
const VALID_SIZES = new Set(['sm', 'md', 'lg', 'xl']);

export function getAppearanceSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_APPEARANCE };
    const parsed = JSON.parse(raw);
    return {
      themeMode: VALID_THEMES.has(parsed.themeMode) ? parsed.themeMode : DEFAULT_APPEARANCE.themeMode,
      uiStyle: VALID_STYLES.has(parsed.uiStyle) ? parsed.uiStyle : DEFAULT_APPEARANCE.uiStyle,
      fontFamily: VALID_FONTS.has(parsed.fontFamily) ? parsed.fontFamily : DEFAULT_APPEARANCE.fontFamily,
      fontSize: VALID_SIZES.has(parsed.fontSize) ? parsed.fontSize : DEFAULT_APPEARANCE.fontSize,
    };
  } catch {
    return { ...DEFAULT_APPEARANCE };
  }
}

export function applyAppearanceSettings(settings = getAppearanceSettings()) {
  if (typeof document === 'undefined') return settings;
  const root = document.documentElement;
  root.setAttribute('data-theme', settings.themeMode || 'light');
  root.setAttribute('data-style', settings.uiStyle || 'modern');
  root.setAttribute('data-font', settings.fontFamily || 'be-vietnam');
  root.setAttribute('data-font-size', settings.fontSize || 'md');
  return settings;
}

export function saveAppearanceSettings(partial = {}) {
  const current = getAppearanceSettings();
  const next = {
    themeMode: VALID_THEMES.has(partial.themeMode) ? partial.themeMode : current.themeMode,
    uiStyle: VALID_STYLES.has(partial.uiStyle) ? partial.uiStyle : current.uiStyle,
    fontFamily: VALID_FONTS.has(partial.fontFamily) ? partial.fontFamily : current.fontFamily,
    fontSize: VALID_SIZES.has(partial.fontSize) ? partial.fontSize : current.fontSize,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  applyAppearanceSettings(next);
  return next;
}

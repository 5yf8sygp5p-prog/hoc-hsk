export const STORAGE_KEY = 'hsk1_ppg_progress_v1';

export const OUTFIT_SKINS = [
  {
    id: 'classic',
    name: 'Nguyên bản',
    requiredDays: 0,
    badge: 'Mặc định',
    description: 'Trang phục Powerpuff kinh điển',
    accent: '#10B981',
  },
  {
    id: 'hanfu',
    name: 'Hán Phục Cổ Trang',
    requiredDays: 3,
    badge: 'Mốc 3 ngày',
    description: 'Trâm cài vàng & dải lụa cổ trang phát sáng',
    accent: '#EF4444',
  },
  {
    id: 'starlight',
    name: 'Chiến Binh Ngân Hà',
    requiredDays: 7,
    badge: 'Mốc 7 ngày',
    description: 'Vương miện ngôi sao & hào quang ngân hà',
    accent: '#F59E0B',
  },
  {
    id: 'champion',
    name: 'Trạng Nguyên HSK 1',
    requiredDays: 14,
    badge: 'Mốc 14 ngày',
    description: 'Mũ Trạng Nguyên & vầng hào quang rồng vàng',
    accent: '#8B5CF6',
  },
];

export const CHECKIN_MILESTONES = [
  {
    days: 1,
    title: 'Khởi đầu rực rỡ',
    reward: '+50 Sao HSK & Huy hiệu Tân Binh',
    skinId: null,
  },
  {
    days: 3,
    title: 'Kiên trì 3 ngày',
    reward: 'Mở khóa trang phục Hán Phục Cổ Trang',
    skinId: 'hanfu',
  },
  {
    days: 7,
    title: 'Tuần lễ vàng',
    reward: 'Mở khóa trang phục Chiến Binh Ngân Hà',
    skinId: 'starlight',
  },
  {
    days: 14,
    title: 'Bậc thầy HSK 1',
    reward: 'Mở khóa trang phục Trạng Nguyên HSK 1',
    skinId: 'champion',
  },
];

export const PINYIN_BASICS = {
  tones: [
    {
      tone: 1,
      name: 'Thanh 1 (Ngang cao)',
      mark: '¯',
      pinyin: 'mā',
      hanzi: '妈',
      meaning: 'Mẹ',
      contour: 'Cao & giữ đều giọng (5→5)',
      guide: 'Đọc cao, phẳng và kéo dài nhẹ như đang ngân một nốt nhạc cao.',
      accent: '#10B981',
    },
    {
      tone: 2,
      name: 'Thanh 2 (Đi lên)',
      mark: 'ˊ',
      pinyin: 'má',
      hanzi: '麻',
      meaning: 'Cây gai',
      contour: 'Lên giọng dứt khoát (3→5)',
      guide: 'Giống dấu sắc tiếng Việt, lên giọng tự nhiên như khi hỏi "Hả?".',
      accent: '#3B82F6',
    },
    {
      tone: 3,
      name: 'Thanh 3 (Xuống rồi lên)',
      mark: 'ˇ',
      pinyin: 'mǎ',
      hanzi: '马',
      meaning: 'Con ngựa',
      contour: 'Hạ thấp rồi vòng lên (2→1→4)',
      guide: 'Gần giống dấu hỏi tiếng Việt, hạ giọng sâu xuống cổ rồi hơi nhấc lên.',
      accent: '#F59E0B',
    },
    {
      tone: 4,
      name: 'Thanh 4 (Dứt khoát xuống)',
      mark: 'ˋ',
      pinyin: 'mà',
      hanzi: '骂',
      meaning: 'Mắng',
      contour: 'Rơi mạnh từ cao xuống thấp (5→1)',
      guide: 'Đọc mạnh, ngắn và dứt khoát từ trên cao rơi xuống như đang ra lệnh.',
      accent: '#EF4444',
    },
  ],
  tips: [
    {
      title: '1. Pinyin là "phiên âm Latin" giúp bạn đọc ngay',
      detail:
        'Chữ Hán không đánh vần trực tiếp như tiếng Việt. Hãy nhìn dòng Pinyin (ví dụ: nǐ hǎo) và bấm nút loa để bắt chước đúng giọng chuẩn.',
    },
    {
      title: '2. Đổi thanh điệu là đổi hoàn toàn nghĩa của từ',
      detail:
        'Cùng âm "ma" nhưng mā là Mẹ, còn mǎ lại là Con ngựa. Luyện nghe 4 thanh điệu ở trên mỗi ngày 1 phút sẽ giúp bạn nói chuẩn ngay từ đầu.',
    },
    {
      title: '3. Mẹo biến điệu cực hay gặp: nǐ hǎo → ní hǎo',
      detail:
        'Khi hai từ mang Thanh 3 đứng liền nhau (như 你好 nǐ hǎo), chữ đầu tiên đọc thành Thanh 2 (ní hǎo) để câu nói nhẹ nhàng, tự nhiên hơn.',
    },
    {
      title: '4. Học 10 từ mỗi ngày, đừng cố học thuộc lòng mặt chữ ngay',
      detail:
        'Trong 15 ngày đầu, hãy ưu tiên Nghe → Nhắc lại → Nhớ mặt chữ quen mắt qua Flashcard và các bài ôn tập. Não sẽ tự ghi nhớ cực nhanh!',
    },
  ],
};

const DEFAULT_PROGRESS = {
  checkInDays: 0,
  lastCheckInDate: null,
  stars: 0,
  completedDays: [],
  rewardedDays: [],
  selectedSkinId: 'classic',
};

export function getTodayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getUnlockedSkinIds(checkInDays = 0) {
  const safeDays = Number.isFinite(checkInDays) ? checkInDays : 0;
  return OUTFIT_SKINS.filter((skin) => safeDays >= skin.requiredDays).map((skin) => skin.id);
}

export function hasCheckedInToday(state) {
  if (!state || !state.lastCheckInDate) return false;
  return state.lastCheckInDate === getTodayKey();
}

function normalizeProgress(raw) {
  const parsed = raw && typeof raw === 'object' ? raw : {};
  const checkInDays =
    Number.isInteger(parsed.checkInDays) && parsed.checkInDays >= 0 ? parsed.checkInDays : 0;
  const stars = Number.isFinite(parsed.stars) && parsed.stars >= 0 ? parsed.stars : 0;
  const completedDays = Array.isArray(parsed.completedDays)
    ? Array.from(
        new Set(
          parsed.completedDays.filter((d) => Number.isInteger(d) && d >= 1 && d <= 15)
        )
      ).sort((a, b) => a - b)
    : [];
  const rewardedDays = Array.isArray(parsed.rewardedDays)
    ? Array.from(
        new Set(
          parsed.rewardedDays.filter((d) => Number.isInteger(d) && d >= 1 && d <= 15)
        )
      )
    : [...completedDays];

  const unlocked = getUnlockedSkinIds(checkInDays);
  const selectedSkinId =
    typeof parsed.selectedSkinId === 'string' && unlocked.includes(parsed.selectedSkinId)
      ? parsed.selectedSkinId
      : 'classic';

  return {
    checkInDays,
    lastCheckInDate: typeof parsed.lastCheckInDate === 'string' ? parsed.lastCheckInDate : null,
    stars,
    completedDays,
    rewardedDays,
    selectedSkinId,
  };
}

export function loadProgress(storageKey = STORAGE_KEY) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { ...DEFAULT_PROGRESS, completedDays: [], rewardedDays: [] };
    }
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) {
      return { ...DEFAULT_PROGRESS, completedDays: [], rewardedDays: [] };
    }
    return normalizeProgress(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_PROGRESS, completedDays: [], rewardedDays: [] };
  }
}

export function saveProgress(state, storageKey = STORAGE_KEY) {
  const normalized = normalizeProgress(state);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(storageKey, JSON.stringify(normalized));
    }
  } catch {
    // Ignore storage quota or private browsing errors
  }
  return normalized;
}

function applyCheckInIncrement(state, setTodayDate) {
  const current = normalizeProgress(state);
  const nextDays = current.checkInDays + 1;
  const milestone = CHECKIN_MILESTONES.find((m) => m.days === nextDays) || null;
  const bonusStars = milestone ? 100 : 0;
  const newlyUnlockedSkin = milestone?.skinId
    ? OUTFIT_SKINS.find((s) => s.id === milestone.skinId) || null
    : null;

  const nextState = saveProgress({
    ...current,
    checkInDays: nextDays,
    lastCheckInDate: setTodayDate ? getTodayKey() : current.lastCheckInDate,
    stars: current.stars + 50 + bonusStars,
  });

  return { nextState, newlyUnlockedSkin };
}

export function performDailyCheckIn(state) {
  const current = normalizeProgress(state);
  if (hasCheckedInToday(current)) {
    return { nextState: current, newlyUnlockedSkin: null };
  }
  return applyCheckInIncrement(current, true);
}

export function simulateNextDayCheckIn(state) {
  return applyCheckInIncrement(state, false);
}

export function toggleDayComplete(state, dayNum) {
  const current = normalizeProgress(state);
  const num = Number(dayNum);
  if (!Number.isInteger(num) || num < 1 || num > 15) {
    return current;
  }

  const isCompleted = current.completedDays.includes(num);
  const nextCompleted = isCompleted
    ? current.completedDays.filter((d) => d !== num)
    : [...current.completedDays, num].sort((a, b) => a - b);

  const alreadyRewarded = current.rewardedDays.includes(num);
  const shouldAwardStars = !isCompleted && !alreadyRewarded;
  const nextRewarded = shouldAwardStars
    ? [...current.rewardedDays, num]
    : current.rewardedDays;

  return saveProgress({
    ...current,
    completedDays: nextCompleted,
    rewardedDays: nextRewarded,
    stars: current.stars + (shouldAwardStars ? 30 : 0),
  });
}

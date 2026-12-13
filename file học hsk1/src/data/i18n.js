import {
  LESSON_TITLES,
  BATTLE_SCOPES,
  HERO_CLASSES,
  LEADERBOARD_TOP5,
  GAME_RULES,
} from './gameData';
import { PINYIN_BASICS } from './skinsAndProgress';

export const LESSON_TITLES_EN = {
  1: 'Basic Greetings',
  2: 'Names & Introductions',
  3: 'Friends & Languages',
  4: 'Family & Age',
  5: 'Numbers & Dates',
  6: 'Skills & Food',
  7: 'Calendar & Schedule',
  8: 'Dining & Shopping',
  9: 'Prices & Objects',
  10: 'Locations & Directions',
  11: 'Work & Places',
  12: 'Time & Daily Routine',
  13: 'Weather & Communication',
  14: 'Hobbies & Lifestyle',
  15: 'Travel & Transport',
  16: 'Social & Politeness',
  17: 'Family & Relationships',
  18: 'Body & Health',
  19: 'Time & Schedule',
  20: 'Food & Dining',
  21: 'Shopping & Money',
  22: 'Home & Objects',
  23: 'Transport & Directions',
  24: 'School & Study',
  25: 'Work & Career',
  26: 'Tech & Media',
  27: 'Hobbies & Sports',
  28: 'Weather & Nature',
  29: 'Emotions & Qualities',
  30: 'Verbs & Connectors',
};

export function getLessonTitle(lessonNum, lang = 'vi') {
  if (lang === 'en') return LESSON_TITLES_EN[lessonNum] || `Lesson ${lessonNum}`;
  return LESSON_TITLES[lessonNum] || `Bài ${lessonNum}`;
}

export function getBattleScopes(lang = 'vi', hskVersion = '3.0') {
  if (hskVersion === '3.0') {
    if (lang === 'en') {
      return [
        { id: 'lesson-1-10', label: 'Lessons 1 – 10', subtitle: 'HSK 2.0 Core Basics', minLesson: 1, maxLesson: 10 },
        { id: 'lesson-11-20', label: 'Lessons 11 – 20', subtitle: 'Daily Life, Health & Dining', minLesson: 11, maxLesson: 20 },
        { id: 'lesson-21-30', label: 'Lessons 21 – 30', subtitle: 'Work, Tech, Nature & Connectors', minLesson: 21, maxLesson: 30 },
        { id: 'all', label: 'All HSK 3.0 (500 Words)', subtitle: 'Full 30-Lesson Challenge', minLesson: 1, maxLesson: 30 },
      ];
    }
    return [
      { id: 'lesson-1-10', label: 'Bài 1 – 10', subtitle: 'Nền tảng giao tiếp cốt lõi', minLesson: 1, maxLesson: 10 },
      { id: 'lesson-11-20', label: 'Bài 11 – 20', subtitle: 'Đời sống, Sức khỏe & Ẩm thực', minLesson: 11, maxLesson: 20 },
      { id: 'lesson-21-30', label: 'Bài 21 – 30', subtitle: 'Công việc, Công nghệ & Thiên nhiên', minLesson: 21, maxLesson: 30 },
      { id: 'all', label: 'Toàn bộ HSK 3.0 (500 từ)', subtitle: 'Thử thách trọn bộ 30 bài', minLesson: 1, maxLesson: 30 },
    ];
  }
  if (lang !== 'en') return BATTLE_SCOPES;
  return [
    {
      id: 'lesson-1-5',
      label: 'Lessons 1 – 5',
      subtitle: 'Basics & Everyday Greetings',
      minLesson: 1,
      maxLesson: 5,
    },
    {
      id: 'lesson-6-10',
      label: 'Lessons 6 – 10',
      subtitle: 'Daily Life, Shopping & Locations',
      minLesson: 6,
      maxLesson: 10,
    },
    {
      id: 'lesson-11-15',
      label: 'Lessons 11 – 15',
      subtitle: 'Time, Weather & Travel',
      minLesson: 11,
      maxLesson: 15,
    },
    {
      id: 'all',
      label: 'All HSK 2.0 (150 Words)',
      subtitle: 'Full 15-Lesson Challenge',
      minLesson: 1,
      maxLesson: 15,
    },
  ];
}

const HERO_EN_MAP = {
  swordsman: {
    role: 'Speed Leader',
    skillName: 'Ice-Pink Laser Breath',
    skillDescription:
      'Answering correctly within 4 seconds fires a critical pink ice beam for +25% bonus damage.',
  },
  archer: {
    role: 'Precision Sonic',
    skillName: 'Supersonic Boom Rings',
    skillDescription:
      'A 3-answer streak unleashes armor-piercing blue sonic rings for extra damage.',
  },
  mage: {
    role: 'Energy Burst',
    skillName: 'Violet Thunderbolt',
    skillDescription:
      'Each correct answer charges 1 power stack; at 3 stacks, calls down a massive purple lightning strike.',
  },
  monk: {
    role: 'Power Brawler',
    skillName: 'Mega Tornado Punch',
    skillDescription:
      'Reduces incoming damage by 30% on wrong answers and restores HP every 2 correct answers.',
  },
};

export function getHeroClasses(lang = 'vi') {
  if (lang !== 'en') return HERO_CLASSES;
  return HERO_CLASSES.map((h) => ({
    ...h,
    ...(HERO_EN_MAP[h.id] || {}),
  }));
}

const LEADERBOARD_TITLES_EN = {
  1: 'HSK Grand Champion',
  2: 'Senior Scholar',
  3: 'Sharpshooter Master',
  4: 'Unbreakable Guardian',
  5: 'Rising Star',
};

export function getLeaderboard(lang = 'vi') {
  if (lang !== 'en') return LEADERBOARD_TOP5;
  return LEADERBOARD_TOP5.map((p) => ({
    ...p,
    title: LEADERBOARD_TITLES_EN[p.rank] || p.title,
  }));
}

export function getGameRules(lang = 'vi') {
  if (lang !== 'en') return GAME_RULES;
  return [
    {
      title: '1v1 Real-Time HSK 1 Quiz Battle',
      detail:
        'Each round presents a Hanzi, Pinyin, or English meaning question drawn from your chosen lesson scope.',
    },
    {
      title: 'Answer Fast & Accurately to Attack',
      detail:
        'Correct answers unleash your hero’s 3D attack; the faster you answer, the higher the damage dealt.',
    },
    {
      title: 'Unleash Signature Power of Four Skills',
      detail:
        'Blossom, Bubbles, Bliss, and Buttercup each perform unique signature animations and special effects.',
    },
    {
      title: 'Victory Condition',
      detail:
        'Reduce your opponent’s HP to 0 to trigger a starry K.O. finish and earn ranking points.',
    },
  ];
}

export function getPinyinBasics(lang = 'vi') {
  if (lang !== 'en') return PINYIN_BASICS;
  return {
    tones: [
      {
        tone: 1,
        name: '1st Tone (High & Level)',
        mark: '¯',
        pinyin: 'mā',
        hanzi: '妈',
        meaning: 'Mother',
        contour: 'High & steady pitch (5→5)',
        guide: 'Keep your voice high, flat, and smooth like singing a steady musical note.',
        accent: '#10B981',
      },
      {
        tone: 2,
        name: '2nd Tone (Rising)',
        mark: 'ˊ',
        pinyin: 'má',
        hanzi: '麻',
        meaning: 'Hemp / Numb',
        contour: 'Crisp rising pitch (3→5)',
        guide: 'Raise your pitch from middle to high, just like asking "What?" in English.',
        accent: '#3B82F6',
      },
      {
        tone: 3,
        name: '3rd Tone (Dip & Rise)',
        mark: 'ˇ',
        pinyin: 'mǎ',
        hanzi: '马',
        meaning: 'Horse',
        contour: 'Dip low then rise (2→1→4)',
        guide: 'Drop your voice low into a gentle dip and lift upward smoothly.',
        accent: '#F59E0B',
      },
      {
        tone: 4,
        name: '4th Tone (Sharp Falling)',
        mark: 'ˋ',
        pinyin: 'mà',
        hanzi: '骂',
        meaning: 'To scold',
        contour: 'Firm falling pitch (5→1)',
        guide: 'Drop decisively from high to low, like a firm exclamation "Stop!".',
        accent: '#EF4444',
      },
    ],
    tips: [
      {
        title: 'Syllable = Initial + Final + Tone',
        detail:
          'Every Pinyin syllable has a beginning consonant (Initial like n, h), a vowel ending (Final like i, ao), and 1 of the 4 tones (nǐ hǎo).',
      },
      {
        title: 'Neutral Tone (No Tone Mark)',
        detail:
          'Syllables without a tone mark (such as ma in 吗 or men in 我们) are spoken lightly, softly, and briefly.',
      },
      {
        title: '3rd Tone Sandhi Rule (3 + 3 → 2 + 3)',
        detail:
          'When two 3rd tones meet (like nǐ + hǎo), pronounce the first syllable like a rising 2nd tone (ní hǎo) so it flows naturally!',
      },
      {
        title: 'Listen → Shadow → Star (★) Tricky Words',
        detail:
          'Tap the speaker icon to hear expressive Mandarin, repeat aloud, and tap ★ on any tricky word to review it in My Stars!',
      },
    ],
  };
}

export function tr(lang, vi, en) {
  return lang === 'en' ? en : vi;
}

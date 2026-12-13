// Curated HSK 1 YouTube Shadowing lessons + SRT/Text parser & custom lesson storage

export const YOUTUBE_SHADOWING_LESSONS = [
  {
    id: 'yt-hsk1-greetings',
    videoId: 'McZW0iDsZns',
    title: 'Bài 1: Chào hỏi & Làm quen HSK 1',
    title_en: 'Lesson 1: HSK 1 Greetings & Introductions',
    level: 'HSK 1',
    segments: [
      { id: 'g1', start: 0, end: 5, hanzi: '你好！很高兴认识你。', pinyin: 'Nǐ hǎo! Hěn gāoxìng rènshi nǐ.', vi: 'Xin chào! Rất vui được làm quen với bạn.', en: 'Hello! Nice to meet you.' },
      { id: 'g2', start: 5, end: 10, hanzi: '请问，你叫什么名字？', pinyin: 'Qǐngwèn, nǐ jiào shénme míngzi?', vi: 'Xin hỏi, bạn tên là gì?', en: 'Excuse me, what is your name?' },
      { id: 'g3', start: 10, end: 16, hanzi: '我叫李明，我是学生。', pinyin: 'Wǒ jiào Lǐ Míng, wǒ shì xuésheng.', vi: 'Tôi tên là Lý Minh, tôi là học sinh.', en: 'My name is Li Ming, I am a student.' },
      { id: 'g4', start: 16, end: 22, hanzi: '你是哪国人？', pinyin: 'Nǐ shì nǎ guó rén?', vi: 'Bạn là người nước nào?', en: 'Which country are you from?' },
      { id: 'g5', start: 22, end: 28, hanzi: '我是越南人，我在学习汉语。', pinyin: 'Wǒ shì Yuènánrén, wǒ zài xuéxí Hànyǔ.', vi: 'Tôi là người Việt Nam, tôi đang học tiếng Trung.', en: 'I am Vietnamese, and I am studying Chinese.' },
      { id: 'g6', start: 28, end: 35, hanzi: '谢谢你！不客气，明天见！', pinyin: 'Xièxie nǐ! Bú kèqi, míngtiān jiàn!', vi: 'Cảm ơn bạn! Không có gì, hẹn gặp ngày mai!', en: 'Thank you! You\'re welcome, see you tomorrow!' },
    ],
  },
  {
    id: 'yt-hsk1-numbers',
    videoId: '2eLP3FuuEVs',
    title: 'Bài 2: Số đếm, Tuổi tác & Thời gian',
    title_en: 'Lesson 2: Numbers, Age & Telling Time',
    level: 'HSK 1',
    segments: [
      { id: 'n1', start: 0, end: 6, hanzi: '一、二、三、四、五、六、七、八、九、十。', pinyin: 'Yī, èr, sān, sì, wǔ, liù, qī, bā, jiǔ, shí.', vi: 'Một, hai, ba, bốn, năm, sáu, bảy, tám, chín, mười.', en: 'One, two, three, four, five, six, seven, eight, nine, ten.' },
      { id: 'n2', start: 6, end: 12, hanzi: '你今年多大了？', pinyin: 'Nǐ jīnnián duō dà le?', vi: 'Năm nay bạn bao nhiêu tuổi rồi?', en: 'How old are you this year?' },
      { id: 'n3', start: 12, end: 18, hanzi: '我今年二十岁了。', pinyin: 'Wǒ jīnnián èrshí suì le.', vi: 'Năm nay tôi 20 tuổi rồi.', en: 'I am 20 years old this year.' },
      { id: 'n4', start: 18, end: 24, hanzi: '现在几点了？', pinyin: 'Xiànzài jǐ diǎn le?', vi: 'Bây giờ là mấy giờ rồi?', en: 'What time is it now?' },
      { id: 'n5', start: 24, end: 31, hanzi: '现在上午九点半。', pinyin: 'Xiànzài shàngwǔ jiǔ diǎn bàn.', vi: 'Bây giờ là 9 giờ rưỡi sáng.', en: 'It is 9:30 in the morning.' },
    ],
  },
  {
    id: 'yt-hsk1-food',
    videoId: 'K6wR8w9lQ3Q',
    title: 'Bài 3: Gọi món ăn & Đồ uống',
    title_en: 'Lesson 3: Ordering Food & Drinks',
    level: 'HSK 1',
    segments: [
      { id: 'f1', start: 0, end: 6, hanzi: '你好！请问你想吃什么？', pinyin: 'Nǐ hǎo! Qǐngwèn nǐ xiǎng chī shénme?', vi: 'Xin chào! Xin hỏi bạn muốn ăn gì?', en: 'Hello! What would you like to eat?' },
      { id: 'f2', start: 6, end: 12, hanzi: '我想吃米饭和中国菜。', pinyin: 'Wǒ xiǎng chī mǐfàn hé Zhōngguó cài.', vi: 'Tôi muốn ăn cơm và món ăn Trung Quốc.', en: 'I want to eat rice and Chinese dishes.' },
      { id: 'f3', start: 12, end: 18, hanzi: '你想喝茶还是喝咖啡？', pinyin: 'Nǐ xiǎng hē chá háishi hē kāfēi?', vi: 'Bạn muốn uống trà hay uống cà phê?', en: 'Would you like tea or coffee?' },
      { id: 'f4', start: 18, end: 24, hanzi: '我要一杯热茶，谢谢！', pinyin: 'Wǒ yào yì bēi rè chá, xièxie!', vi: 'Cho tôi một tách trà nóng, cảm ơn!', en: 'I would like a cup of hot tea, thanks!' },
      { id: 'f5', start: 24, end: 31, hanzi: '这家饭馆的菜又好吃又便宜。', pinyin: 'Zhè jiā fànguǎn de cài yòu hǎochī yòu piányi.', vi: 'Món ăn của nhà hàng này vừa ngon vừa rẻ.', en: 'This restaurant\'s food is both tasty and cheap.' },
    ],
  },
  {
    id: 'yt-hsk1-shopping',
    videoId: 'b9Ayvjy-Dgs',
    title: 'Bài 4: Đi siêu thị & Hỏi giá tiền',
    title_en: 'Lesson 4: Shopping & Asking Prices',
    level: 'HSK 1',
    segments: [
      { id: 's1', start: 0, end: 6, hanzi: '请问，这个杯子多少钱？', pinyin: 'Qǐngwèn, zhège bēizi duōshao qián?', vi: 'Xin hỏi cái cốc này bao nhiêu tiền?', en: 'Excuse me, how much is this cup?' },
      { id: 's2', start: 6, end: 12, hanzi: '这个杯子二十五块钱。', pinyin: 'Zhège bēizi èrshíwǔ kuài qián.', vi: 'Cái cốc này 25 tệ.', en: 'This cup is 25 yuan.' },
      { id: 's3', start: 12, end: 18, hanzi: '太贵了，能便宜一点儿吗？', pinyin: 'Tài guì le, néng piányi yìdiǎnr ma?', vi: 'Đắt quá, có thể rẻ hơn chút không?', en: 'Too expensive, can it be a bit cheaper?' },
      { id: 's4', start: 18, end: 25, hanzi: '好吧，二十块，你要几个？', pinyin: 'Hǎo ba, èrshí kuài, nǐ yào jǐ ge?', vi: 'Được rồi, 20 tệ, bạn lấy mấy cái?', en: 'Okay, 20 yuan — how many do you want?' },
      { id: 's5', start: 25, end: 32, hanzi: '我要两个，给你钱。', pinyin: 'Wǒ yào liǎng ge, gěi nǐ qián.', vi: 'Tôi lấy hai cái, gửi bạn tiền này.', en: 'I\'ll take two, here is the money.' },
    ],
  },
  {
    id: 'yt-hsk1-daily',
    videoId: 'aJACDvEmR7s',
    title: 'Bài 5: Sinh hoạt hàng ngày & Hỏi đường',
    title_en: 'Lesson 5: Daily Routine & Directions',
    level: 'HSK 1',
    segments: [
      { id: 'd1', start: 0, end: 6, hanzi: '今天天气很好，不冷也不热。', pinyin: 'Jīntiān tiānqì hěn hǎo, bù lěng yě bú rè.', vi: 'Thời tiết hôm nay rất đẹp, không lạnh cũng không nóng.', en: 'The weather is great today — neither cold nor hot.' },
      { id: 'd2', start: 6, end: 12, hanzi: '请问，火车站在哪儿？', pinyin: 'Qǐngwèn, huǒchēzhàn zài nǎr?', vi: 'Xin hỏi ga tàu hỏa ở đâu ạ?', en: 'Excuse me, where is the train station?' },
      { id: 'd3', start: 12, end: 19, hanzi: '你可以坐地铁，非常方便。', pinyin: 'Nǐ kěyǐ zuò dìtiě, fēicháng fāngbiàn.', vi: 'Bạn có thể đi tàu điện ngầm, vô cùng tiện lợi.', en: 'You can take the subway, it\'s very convenient.' },
      { id: 'd4', start: 19, end: 26, hanzi: '我每天晚上都复习汉语生词。', pinyin: 'Wǒ měitiān wǎnshang dōu fùxí Hànyǔ shēngcí.', vi: 'Mỗi tối tôi đều ôn tập từ mới tiếng Trung.', en: 'Every evening I review new Chinese vocabulary.' },
      { id: 'd5', start: 26, end: 33, hanzi: '学习汉语虽然有点难，但是很有趣！', pinyin: 'Xuéxí Hànyǔ suīrán yǒudiǎn nán, dànshì hěn yǒuqù!', vi: 'Học tiếng Trung tuy hơi khó nhưng rất thú vị!', en: 'Learning Chinese is a bit hard, yet super interesting!' },
    ],
  },
];

const CUSTOM_YT_KEY = 'hsk1_custom_yt_shadowing_v1';

export function loadCustomYouTubeLessons() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(CUSTOM_YT_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomYouTubeLessons(list) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(CUSTOM_YT_KEY, JSON.stringify(list || []));
    }
  } catch {
    // ignore
  }
}

export function extractYouTubeId(input) {
  const s = String(input || '').trim();
  if (!s) return null;
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
  const patterns = [
    /[?&]v=([A-Za-z0-9_-]{11})/,
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/embed\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/shorts\/([A-Za-z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const m = s.match(re);
    if (m) return m[1];
  }
  return null;
}

function parseTimestamp(ts) {
  // Supports HH:MM:SS,mmm or MM:SS,mmm or MM:SS or SS
  const clean = String(ts || '').trim().replace(',', '.');
  const parts = clean.split(':').map(Number);
  if (parts.some((n) => Number.isNaN(n))) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] || 0;
}

/**
 * Parses either:
 * 1) Standard SRT blocks (00:00:01,000 --> 00:00:04,500)
 * 2) Pipe-delimited lines: "0:05 | 你好 | nǐ hǎo | Xin chào"
 * 3) Plain lines (auto-spaced every 4 seconds)
 */
export function parseSubtitleText(rawText) {
  const text = String(rawText || '').replace(/\r\n/g, '\n').trim();
  if (!text) return [];

  // 1. Check for SRT format
  if (text.includes('-->')) {
    const blocks = text.split(/\n\s*\n/);
    const segments = [];
    blocks.forEach((block, idx) => {
      const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
      const timeLineIdx = lines.findIndex((l) => l.includes('-->'));
      if (timeLineIdx === -1) return;
      const [startStr, endStr] = lines[timeLineIdx].split('-->');
      const start = Math.max(0, parseTimestamp(startStr));
      const end = Math.max(start + 1, parseTimestamp(endStr));
      const contentLines = lines.slice(timeLineIdx + 1);
      if (contentLines.length === 0) return;

      // Support either multi-line (line1=hanzi, line2=pinyin, line3=meaning) or pipe-separated
      let hanzi = contentLines[0];
      let pinyin = contentLines[1] || '';
      let meaning = contentLines[2] || '';
      if (contentLines.length === 1 && hanzi.includes('|')) {
        const parts = hanzi.split('|').map((p) => p.trim());
        hanzi = parts[0] || '';
        pinyin = parts[1] || '';
        meaning = parts[2] || '';
      }

      segments.push({
        id: `srt-${idx}-${Date.now()}`,
        start,
        end,
        hanzi,
        pinyin,
        vi: meaning,
        en: meaning,
      });
    });
    if (segments.length > 0) return segments;
  }

  // 2. Line-by-line format (optional leading timestamp mm:ss)
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const parsed = lines.map((line, idx) => {
    const parts = line.split('|').map((p) => p.trim());
    let start = idx * 4;
    let cursor = 0;

    if (parts.length > 1 && /^\d{1,2}:\d{2}(?::\d{2})?$/.test(parts[0])) {
      start = parseTimestamp(parts[0]);
      cursor = 1;
    } else {
      const m = parts[0].match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s+(.+)$/);
      if (m) {
        start = parseTimestamp(m[1]);
        parts[0] = m[2];
      }
    }

    const hanzi = parts[cursor] || '';
    const pinyin = parts[cursor + 1] || '';
    const meaning = parts[cursor + 2] || '';

    return {
      id: `txt-${idx}-${Date.now()}`,
      start,
      end: start + 4,
      hanzi,
      pinyin,
      vi: meaning,
      en: meaning,
    };
  });

  // Auto-adjust end times to next segment's start if ascending
  for (let i = 0; i < parsed.length - 1; i += 1) {
    if (parsed[i + 1].start > parsed[i].start) {
      parsed[i].end = parsed[i + 1].start;
    }
  }
  return parsed.filter((s) => s.hanzi);
}

export function formatSec(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

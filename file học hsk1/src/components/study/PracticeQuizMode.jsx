import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Flame,
  Headphones,
  HelpCircle,
  RefreshCw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { speakChinese } from '../../utils/speech';

const SESSION_LENGTH = 10;
const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function shuffleArray(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickDistractors(pool, excludePredicate, count = 3) {
  const candidates = shuffleArray(pool.filter((item) => !excludePredicate(item)));
  return candidates.slice(0, count);
}

function buildVocabQuestion(word, allPool, index) {
  const isHanziToMeaning = index % 2 === 0;
  const distractors = pickDistractors(
    allPool,
    (w) => w.id === word.id || w.meaning === word.meaning || w.hanzi === word.hanzi,
    3
  );

  if (isHanziToMeaning) {
    const rawOptions = shuffleArray([
      { text: word.meaning, isCorrect: true },
      ...distractors.map((d) => ({ text: d.meaning, isCorrect: false })),
    ]);
    return {
      id: `vocab-${word.id}-${index}`,
      type: 'vocab',
      typeLabel: 'Trắc nghiệm từ vựng',
      badgeClass: 'bg-[#ECFDF5] text-[#059669]',
      prompt: 'Chọn nghĩa tiếng Việt đúng của từ sau:',
      highlightHanzi: word.hanzi,
      highlightPinyin: word.pinyin,
      audioHanzi: word.hanzi,
      options: rawOptions.map((o) => ({ primary: o.text })),
      correctIndex: rawOptions.findIndex((o) => o.isCorrect),
      explanation: `${word.hanzi} (${word.pinyin}) có nghĩa là "${word.meaning}". Ví dụ: ${word.example_hanzi} (${word.example_meaning})`,
    };
  }

  const rawOptions = shuffleArray([
    { primary: word.hanzi, secondary: word.pinyin, isCorrect: true },
    ...distractors.map((d) => ({ primary: d.hanzi, secondary: d.pinyin, isCorrect: false })),
  ]);
  return {
    id: `vocab-rev-${word.id}-${index}`,
    type: 'vocab',
    typeLabel: 'Trắc nghiệm từ vựng',
    badgeClass: 'bg-[#ECFDF5] text-[#059669]',
    prompt: 'Chọn chữ Hán và Pinyin tương ứng với nghĩa sau:',
    highlightText: word.meaning,
    audioHanzi: word.hanzi,
    hideAudioBeforeAnswer: true,
    options: rawOptions.map((o) => ({ primary: o.primary, secondary: o.secondary, isHanzi: true })),
    correctIndex: rawOptions.findIndex((o) => o.isCorrect),
    explanation: `"${word.meaning}" trong tiếng Trung là ${word.hanzi} (${word.pinyin}).`,
  };
}

function buildFillBlankQuestion(word, allPool, index) {
  const blanked = word.example_hanzi.replace(word.hanzi, ' ____ ');
  const distractors = pickDistractors(
    allPool,
    (w) => w.id === word.id || w.hanzi === word.hanzi,
    3
  );
  const rawOptions = shuffleArray([
    { primary: word.hanzi, secondary: word.pinyin, isCorrect: true },
    ...distractors.map((d) => ({ primary: d.hanzi, secondary: d.pinyin, isCorrect: false })),
  ]);

  return {
    id: `fill-${word.id}-${index}`,
    type: 'fill_blank',
    typeLabel: 'Điền vào chỗ trống',
    badgeClass: 'bg-[#EFF6FF] text-[#2563EB]',
    prompt: 'Chọn từ thích hợp điền vào chỗ trống trong câu:',
    highlightHanzi: blanked,
    hintText: `Gợi ý nghĩa: "${word.example_meaning}"`,
    audioHanzi: word.example_hanzi,
    hideAudioBeforeAnswer: true,
    options: rawOptions.map((o) => ({ primary: o.primary, secondary: o.secondary, isHanzi: true })),
    correctIndex: rawOptions.findIndex((o) => o.isCorrect),
    explanation: `Câu hoàn chỉnh: ${word.example_hanzi} (${word.example_pinyin}) — ${word.example_meaning}`,
  };
}

function buildTranslateQuestion(word, allPool, index) {
  const useSentence = Boolean(word.example_hanzi && word.example_meaning && index % 2 === 0);
  const distractors = pickDistractors(
    allPool,
    (w) =>
      w.id === word.id ||
      w.hanzi === word.hanzi ||
      (useSentence && w.example_hanzi === word.example_hanzi),
    3
  );

  if (useSentence) {
    const rawOptions = shuffleArray([
      { primary: word.example_hanzi, secondary: word.example_pinyin, isCorrect: true },
      ...distractors.map((d) => ({
        primary: d.example_hanzi || d.hanzi,
        secondary: d.example_pinyin || d.pinyin,
        isCorrect: false,
      })),
    ]);
    return {
      id: `trans-s-${word.id}-${index}`,
      type: 'translate',
      typeLabel: 'Dịch ngắn Việt → Trung',
      badgeClass: 'bg-[#FEF3C7] text-[#B45309]',
      prompt: 'Chọn câu tiếng Trung dịch đúng nghĩa câu tiếng Việt sau:',
      highlightText: word.example_meaning,
      audioHanzi: word.example_hanzi,
      hideAudioBeforeAnswer: true,
      options: rawOptions.map((o) => ({ primary: o.primary, secondary: o.secondary, isHanzi: true })),
      correctIndex: rawOptions.findIndex((o) => o.isCorrect),
      explanation: `Bản dịch chuẩn: ${word.example_hanzi} (${word.example_pinyin}). Từ khóa trọng tâm: ${word.hanzi} (${word.meaning}).`,
    };
  }

  const rawOptions = shuffleArray([
    { primary: word.hanzi, secondary: word.pinyin, isCorrect: true },
    ...distractors.map((d) => ({ primary: d.hanzi, secondary: d.pinyin, isCorrect: false })),
  ]);
  return {
    id: `trans-w-${word.id}-${index}`,
    type: 'translate',
    typeLabel: 'Dịch ngắn Việt → Trung',
    badgeClass: 'bg-[#FEF3C7] text-[#B45309]',
    prompt: 'Dịch từ/cụm từ tiếng Việt sau sang tiếng Trung:',
    highlightText: word.meaning,
    audioHanzi: word.hanzi,
    hideAudioBeforeAnswer: true,
    options: rawOptions.map((o) => ({ primary: o.primary, secondary: o.secondary, isHanzi: true })),
    correctIndex: rawOptions.findIndex((o) => o.isCorrect),
    explanation: `"${word.meaning}" dịch sang tiếng Trung là ${word.hanzi} (${word.pinyin}).`,
  };
}

function buildListeningFromLessonItem(item, index) {
  return {
    id: `listen-item-${item.id || index}`,
    type: 'listening',
    typeLabel: 'Nghe hiểu (zh-CN)',
    badgeClass: 'bg-[#F3E8FF] text-[#7C3AED]',
    prompt: item.question || 'Nghe đoạn tiếng Trung và chọn đáp án đúng:',
    audioHanzi: item.audioHanzi,
    audioPinyin: item.audioPinyin,
    audioMeaning: item.audioMeaning,
    options: (item.options || []).map((opt) => ({ primary: opt })),
    correctIndex: typeof item.correctIndex === 'number' ? item.correctIndex : 0,
    explanation: item.explanation || '',
  };
}

function buildListeningFromWord(word, allPool, index) {
  const useExample = Boolean(word.example_hanzi && word.example_meaning);
  const audioHanzi = useExample ? word.example_hanzi : word.hanzi;
  const audioPinyin = useExample ? word.example_pinyin : word.pinyin;
  const audioMeaning = useExample ? word.example_meaning : word.meaning;

  const distractors = pickDistractors(
    allPool,
    (w) =>
      w.id === word.id ||
      (useExample ? w.example_meaning === audioMeaning : w.meaning === audioMeaning),
    3
  );

  const rawOptions = shuffleArray([
    { primary: audioMeaning, isCorrect: true },
    ...distractors.map((d) => ({
      primary: useExample ? d.example_meaning || d.meaning : d.meaning,
      isCorrect: false,
    })),
  ]);

  return {
    id: `listen-word-${word.id}-${index}`,
    type: 'listening',
    typeLabel: 'Nghe hiểu (zh-CN)',
    badgeClass: 'bg-[#F3E8FF] text-[#7C3AED]',
    prompt: useExample
      ? 'Nghe câu tiếng Trung sau và chọn nghĩa tiếng Việt đúng:'
      : 'Nghe từ tiếng Trung sau và chọn nghĩa tiếng Việt đúng:',
    audioHanzi,
    audioPinyin,
    audioMeaning,
    options: rawOptions.map((o) => ({ primary: o.primary })),
    correctIndex: rawOptions.findIndex((o) => o.isCorrect),
    explanation: `Từ trọng tâm: ${word.hanzi} (${word.pinyin}) = ${word.meaning}.`,
  };
}

function generateQuizSession({ words, selectedLesson, lessonsData, quizMode }) {
  if (!words || words.length === 0) return [];

  const relevantLessons =
    selectedLesson === 'all'
      ? lessonsData || []
      : (lessonsData || []).filter((l) => l.lesson === selectedLesson);

  const lessonListeningPool = shuffleArray(
    relevantLessons.flatMap((l) => l.listeningItems || [])
  );

  const shuffledWords = shuffleArray(words);
  const questions = [];

  if (quizMode === 'listening') {
    // Prioritize curated listeningItems from lessonsData, then pad with word audio questions
    for (let i = 0; i < lessonListeningPool.length && questions.length < SESSION_LENGTH; i += 1) {
      questions.push(buildListeningFromLessonItem(lessonListeningPool[i], i));
    }
    let wordIdx = 0;
    while (questions.length < SESSION_LENGTH && wordIdx < shuffledWords.length) {
      questions.push(buildListeningFromWord(shuffledWords[wordIdx], words, wordIdx));
      wordIdx += 1;
    }
    return shuffleArray(questions);
  }

  // Mixed mode (4 types): aim for 3 vocab, 2 fill_blank, 2 translate, 3 listening (total 10)
  const usedWordIds = new Set();
  const takeWord = (predicate) => {
    const found = shuffledWords.find((w) => !usedWordIds.has(w.id) && (!predicate || predicate(w)));
    if (found) {
      usedWordIds.add(found.id);
      return found;
    }
    // Fallback: allow reuse if scope has fewer than 10 words
    return shuffledWords.find((w) => !predicate || predicate(w)) || shuffledWords[0];
  };

  // 1. Listening (3 questions)
  const listeningTarget = Math.min(3, Math.max(lessonListeningPool.length, 2));
  for (let i = 0; i < listeningTarget; i += 1) {
    if (lessonListeningPool[i]) {
      questions.push(buildListeningFromLessonItem(lessonListeningPool[i], i));
    } else {
      const w = takeWord();
      if (w) questions.push(buildListeningFromWord(w, words, i));
    }
  }

  // 2. Fill in the blank (2 questions)
  for (let i = 0; i < 2; i += 1) {
    const w = takeWord(
      (item) =>
        Boolean(item.example_hanzi) &&
        item.example_hanzi.includes(item.hanzi) &&
        item.example_hanzi.length > item.hanzi.length
    );
    if (w && w.example_hanzi && w.example_hanzi.includes(w.hanzi)) {
      questions.push(buildFillBlankQuestion(w, words, i));
    }
  }

  // 3. Translate Vi -> Zh (2 questions)
  for (let i = 0; i < 2; i += 1) {
    const w = takeWord();
    if (w) questions.push(buildTranslateQuestion(w, words, i));
  }

  // 4. Fill remaining up to SESSION_LENGTH with Vocab
  let vocabIdx = 0;
  while (questions.length < SESSION_LENGTH) {
    const w = takeWord();
    if (!w) break;
    questions.push(buildVocabQuestion(w, words, vocabIdx));
    vocabIdx += 1;
  }

  return shuffleArray(questions);
}

export default function PracticeQuizMode({ words = [], selectedLesson = 'all', lessonsData = [] }) {
  const [quizMode, setQuizMode] = useState('mixed'); // 'mixed' | 'listening'
  const [sessionSeed, setSessionSeed] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const questions = useMemo(
    () => generateQuizSession({ words, selectedLesson, lessonsData, quizMode }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [words, selectedLesson, lessonsData, quizMode, sessionSeed]
  );

  // Reset progress whenever scope or mode changes
  useEffect(() => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setIsFinished(false);
  }, [words, selectedLesson, quizMode, sessionSeed]);

  const currentQ = questions[currentIndex] || null;
  const hasAnswered = selectedOption !== null;
  const isCorrectChoice = hasAnswered && currentQ && selectedOption === currentQ.correctIndex;

  const handleSelectOption = (optionIndex) => {
    if (hasAnswered || !currentQ) return;
    setSelectedOption(optionIndex);
    if (optionIndex === currentQ.correctIndex) {
      setScore((prev) => prev + 1);
      setStreak((prev) => {
        const next = prev + 1;
        setBestStreak((best) => Math.max(best, next));
        return next;
      });
    } else {
      setStreak(0);
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 >= questions.length) {
      setIsFinished(true);
    } else {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    }
  };

  const handleStartNewSession = () => {
    setSessionSeed((prev) => prev + 1);
  };

  if (words.length < 4) {
    return (
      <div className="rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] p-10 text-center shadow-sm">
        <p className="text-base font-bold text-[#1E293B]">
          Cần ít nhất 4 từ vựng để tạo bài luyện tập
        </p>
        <p className="mt-1 text-sm text-[#64748B]">
          Vui lòng chọn một bài học có đủ từ vựng hoặc chọn &ldquo;Toàn bộ 150 từ HSK 1&rdquo;.
        </p>
      </div>
    );
  }

  const totalQ = questions.length;
  const progressPct = totalQ > 0 ? Math.round(((currentIndex + (isFinished ? 1 : 0)) / totalQ) * 100) : 0;

  return (
    <div className="space-y-5">
      {/* Top Mode Switcher + Score / Streak Bar */}
      <div className="rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Mode Filter Pills */}
          <div className="inline-flex rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-1">
            <button
              type="button"
              onClick={() => setQuizMode('mixed')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                quizMode === 'mixed'
                  ? 'bg-[#10B981] text-white shadow-sm'
                  : 'text-[#475569] hover:text-[#1E293B]'
              }`}
            >
              <HelpCircle className="h-3.5 w-3.5" />
              Tổng hợp (4 dạng)
            </button>
            <button
              type="button"
              onClick={() => setQuizMode('listening')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                quizMode === 'listening'
                  ? 'bg-[#10B981] text-white shadow-sm'
                  : 'text-[#475569] hover:text-[#1E293B]'
              }`}
            >
              <Headphones className="h-3.5 w-3.5" />
              Chỉ Nghe hiểu
            </button>
          </div>

          {/* Score & Streak */}
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-3 py-1 text-xs font-bold text-[#059669]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Điểm: {score} / {totalQ}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF7ED] px-3 py-1 text-xs font-bold text-[#EA580C]">
              <Flame className="h-3.5 w-3.5" />
              Chuỗi đúng: {streak}
            </span>
            <button
              type="button"
              onClick={handleStartNewSession}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white px-3 py-1 text-xs font-semibold text-[#475569] transition hover:border-[#10B981] hover:text-[#059669]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Đổi bộ câu hỏi
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-[#64748B]">
            <span>
              {isFinished
                ? `Hoàn thành ${totalQ} / ${totalQ} câu`
                : `Câu ${currentIndex + 1} / ${totalQ}`}
            </span>
            <span>{isFinished ? '100%' : `${progressPct}%`}</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
            <div
              className="h-full rounded-full bg-[#10B981] transition-all duration-300"
              style={{ width: `${isFinished ? 100 : Math.max(progressPct, 5)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Summary Card */}
      {isFinished ? (
        <div className="mx-auto max-w-xl rounded-[16px] border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#ECFDF5] text-[#10B981]">
            <Award className="h-9 w-9" />
          </div>
          <h3 className="mt-4 text-2xl font-extrabold text-[#1E293B]">
            Hoàn thành bài luyện tập!
          </h3>
          <p className="mt-1.5 text-sm text-[#64748B]">
            {score >= Math.ceil(totalQ * 0.8)
              ? 'Tuyệt vời! Bạn nắm rất vững kiến thức HSK 1 trong phạm vi này.'
              : score >= Math.ceil(totalQ * 0.5)
                ? 'Khá tốt! Tiếp tục ôn thêm một lượt để đạt điểm tuyệt đối nhé.'
                : 'Cố gắng lên! Hãy xem lại từ vựng và Flashcard rồi thử lại nhé.'}
          </p>

          <div className="mt-6 grid grid-cols-3 gap-3">
            <div className="rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <div className="text-xs font-semibold text-[#64748B]">Chính xác</div>
              <div className="mt-1 text-2xl font-extrabold text-[#10B981]">
                {score}/{totalQ}
              </div>
            </div>
            <div className="rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <div className="text-xs font-semibold text-[#64748B]">Tỷ lệ đúng</div>
              <div className="mt-1 text-2xl font-extrabold text-[#1E293B]">
                {totalQ > 0 ? Math.round((score / totalQ) * 100) : 0}%
              </div>
            </div>
            <div className="rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <div className="text-xs font-semibold text-[#64748B]">Chuỗi cao nhất</div>
              <div className="mt-1 text-2xl font-extrabold text-[#EA580C]">{bestStreak}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleStartNewSession}
            className="mt-6 inline-flex items-center gap-2 rounded-[10px] bg-[#10B981] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#059669]"
          >
            <RefreshCw className="h-4 w-4" />
            Làm bộ câu hỏi mới
          </button>
        </div>
      ) : currentQ ? (
        /* Active Question Card */
        <div className="mx-auto max-w-3xl rounded-[16px] border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-sm sm:p-7">
          {/* Question Type Badge & Audio Trigger */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${currentQ.badgeClass}`}
            >
              {currentQ.typeLabel}
            </span>

            {currentQ.audioHanzi &&
              currentQ.type !== 'listening' &&
              (!currentQ.hideAudioBeforeAnswer || hasAnswered) && (
                <button
                  type="button"
                  onClick={() => speakChinese(currentQ.audioHanzi)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-semibold text-[#475569] transition hover:border-[#10B981] hover:bg-[#ECFDF5] hover:text-[#059669]"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Nghe phát âm
                </button>
              )}
          </div>

          {/* Prompt */}
          <p className="mt-4 text-sm font-semibold text-[#64748B]">{currentQ.prompt}</p>

          {/* Question Body */}
          {currentQ.type === 'listening' ? (
            <div className="mt-4 flex flex-col items-center rounded-[14px] border border-[#E2E8F0] bg-[#F8FAFC] px-5 py-6 text-center">
              <button
                type="button"
                onClick={() => speakChinese(currentQ.audioHanzi)}
                className="inline-flex items-center gap-3 rounded-full bg-[#10B981] px-7 py-3.5 text-base font-bold text-white shadow-md transition hover:scale-[1.02] hover:bg-[#059669] active:scale-[0.99]"
              >
                <Volume2 className="h-6 w-6" />
                <span>Nghe câu hỏi</span>
              </button>
              <p className="mt-3 text-xs font-medium text-[#64748B]">
                Nhấn nút trên để nghe lại bất cứ lúc nào (giọng chuẩn zh-CN)
              </p>
            </div>
          ) : (
            <div className="mt-4 rounded-[14px] border border-[#E2E8F0] bg-[#F8FAFC] px-5 py-6 text-center">
              {currentQ.highlightHanzi && (
                <div className="font-hanzi text-3xl font-bold tracking-wide text-[#1E293B] sm:text-4xl">
                  {currentQ.highlightHanzi}
                </div>
              )}
              {currentQ.highlightPinyin && (
                <div className="mt-2 text-base font-semibold text-[#10B981]">
                  {currentQ.highlightPinyin}
                </div>
              )}
              {currentQ.highlightText && (
                <div className="text-xl font-bold text-[#1E293B] sm:text-2xl">
                  {currentQ.highlightText}
                </div>
              )}
              {currentQ.hintText && (
                <p className="mt-2.5 text-sm font-medium text-[#64748B]">{currentQ.hintText}</p>
              )}
            </div>
          )}

          {/* 4 Choices Grid */}
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {currentQ.options.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrect = idx === currentQ.correctIndex;

              let cardClass =
                'border-[#E2E8F0] bg-[#FFFFFF] text-[#1E293B] hover:border-[#10B981] hover:bg-[#F8FAFC]';
              let letterClass = 'bg-[#F1F5F9] text-[#475569]';

              if (hasAnswered) {
                if (isCorrect) {
                  cardClass = 'border-[#10B981] bg-[#ECFDF5] text-[#065F46]';
                  letterClass = 'bg-[#10B981] text-white';
                } else if (isSelected && !isCorrect) {
                  cardClass = 'border-[#EF4444] bg-[#FEF2F2] text-[#991B1B]';
                  letterClass = 'bg-[#EF4444] text-white';
                } else {
                  cardClass = 'border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8] opacity-70';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={hasAnswered}
                  onClick={() => handleSelectOption(idx)}
                  className={`flex items-center gap-3 rounded-[12px] border-2 px-4 py-3.5 text-left transition ${cardClass} ${
                    hasAnswered ? 'cursor-default' : 'cursor-pointer'
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${letterClass}`}
                  >
                    {OPTION_LETTERS[idx] || idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div
                      className={`${
                        opt.isHanzi ? 'font-hanzi text-lg font-bold' : 'text-sm font-semibold'
                      } leading-snug`}
                    >
                      {opt.primary}
                    </div>
                    {opt.secondary && (
                      <div className="mt-0.5 text-xs font-semibold text-[#10B981]">
                        {opt.secondary}
                      </div>
                    )}
                  </div>
                  {hasAnswered && isCorrect && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#10B981]" />
                  )}
                  {hasAnswered && isSelected && !isCorrect && (
                    <XCircle className="h-5 w-5 shrink-0 text-[#EF4444]" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Feedback + Transcript & Explanation Panel */}
          {hasAnswered && (
            <div
              className={`mt-5 rounded-[12px] border p-4 ${
                isCorrectChoice
                  ? 'border-[#A7F3D0] bg-[#ECFDF5]'
                  : 'border-[#FECACA] bg-[#FEF2F2]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-sm font-extrabold ${
                    isCorrectChoice ? 'text-[#059669]' : 'text-[#DC2626]'
                  }`}
                >
                  {isCorrectChoice ? 'Chính xác! Làm tốt lắm!' : 'Chưa đúng rồi! Xem đáp án nhé:'}
                </span>

                {currentQ.audioHanzi && (
                  <button
                    type="button"
                    onClick={() => speakChinese(currentQ.audioHanzi)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-semibold text-[#334155] transition hover:border-[#10B981] hover:text-[#059669]"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    Nghe lại
                  </button>
                )}
              </div>

              {/* Listening Transcript Reveal */}
              {currentQ.type === 'listening' && (
                <div className="mt-3 rounded-[10px] border border-[#E2E8F0] bg-white p-3.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    Transcript (Nội dung nghe)
                  </div>
                  <p className="mt-1.5 font-hanzi text-xl font-bold text-[#1E293B]">
                    {currentQ.audioHanzi}
                  </p>
                  {currentQ.audioPinyin && (
                    <p className="mt-0.5 text-sm font-semibold text-[#10B981]">
                      {currentQ.audioPinyin}
                    </p>
                  )}
                  {currentQ.audioMeaning && (
                    <p className="mt-1 text-sm text-[#475569]">{currentQ.audioMeaning}</p>
                  )}
                </div>
              )}

              {currentQ.explanation && (
                <div className="mt-2.5 text-sm leading-relaxed text-[#334155]">
                  <strong className="font-bold text-[#1E293B]">Giải thích: </strong>
                  {currentQ.explanation}
                </div>
              )}

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="inline-flex items-center gap-2 rounded-[10px] bg-[#10B981] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#059669]"
                >
                  <span>{currentIndex + 1 >= totalQ ? 'Xem kết quả' : 'Câu tiếp theo'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

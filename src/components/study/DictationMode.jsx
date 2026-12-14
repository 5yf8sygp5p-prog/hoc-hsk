import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Keyboard,
  LayoutGrid,
  RefreshCw,
  RotateCcw,
  Star,
  Volume2,
  XCircle,
} from 'lucide-react';
import { speakChinese } from '../../utils/speech';
import { tr } from '../../data/i18n';

const SESSION_SIZE = 10;

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Strip tone marks, spaces, and punctuation for forgiving Pinyin comparison
function normalizePinyin(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ü/g, 'v')
    .replace(/[^a-z0-9]/g, '');
}

// Split an example Chinese sentence into meaningful tiles (keeps the target word intact!)
function tokenizeSentence(sentence, targetWord) {
  const clean = String(sentence || '')
    .replace(/[，。！？、；：“”‘’（）().,!?]/g, '')
    .trim();
  if (!clean) return [];

  const tokens = [];
  let i = 0;
  while (i < clean.length) {
    if (targetWord && targetWord.length > 1 && clean.startsWith(targetWord, i)) {
      tokens.push(targetWord);
      i += targetWord.length;
    } else if (/[A-Za-z0-9]/.test(clean[i])) {
      let word = '';
      while (i < clean.length && /[A-Za-z0-9 ]/.test(clean[i])) {
        word += clean[i];
        i += 1;
      }
      if (word.trim()) tokens.push(word.trim());
    } else if (clean[i].trim()) {
      tokens.push(clean[i]);
      i += 1;
    } else {
      i += 1;
    }
  }
  return tokens;
}

export default function DictationMode({
  words = [],
  lang = 'vi',
  savedWordIds = [],
  onToggleWordBookmark,
  onRecordMistake,
  onComplete,
}) {
  const [subMode, setSubMode] = useState('pinyin'); // 'pinyin' | 'tiles'
  const [seed, setSeed] = useState(0);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  // Type Pinyin state
  const [pinyinInput, setPinyinInput] = useState('');

  // Tile builder state
  const [selectedTileIds, setSelectedTileIds] = useState([]);

  // Grading state
  const [result, setResult] = useState(null); // null | 'correct' | 'wrong'

  const savedSet = useMemo(() => new Set(savedWordIds), [savedWordIds]);

  const items = useMemo(() => {
    const eligible =
      subMode === 'tiles'
        ? words.filter((w) => tokenizeSentence(w.example_hanzi, w.hanzi).length >= 3)
        : words;
    const pool = eligible.length >= 3 ? eligible : words;
    return shuffleArray(pool).slice(0, Math.min(SESSION_SIZE, pool.length));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [words, subMode, seed]);

  useEffect(() => {
    setIndex(0);
    setScore(0);
    setFinished(false);
    setPinyinInput('');
    setSelectedTileIds([]);
    setResult(null);
  }, [words, subMode, seed]);

  const current = items[index] || null;
  const isStarred = current ? savedSet.has(current.id) : false;

  const targetTokens = useMemo(() => {
    if (!current || subMode !== 'tiles') return [];
    return tokenizeSentence(current.example_hanzi, current.hanzi);
  }, [current, subMode]);

  const scrambledTiles = useMemo(() => {
    const indexed = targetTokens.map((text, idx) => ({ id: `${index}-${idx}`, text }));
    return shuffleArray(indexed);
  }, [targetTokens, index]);

  const handlePlayAudio = () => {
    if (!current) return;
    const text = subMode === 'tiles' ? current.example_hanzi : current.hanzi;
    speakChinese(text, { rate: 0.85 });
  };

  const handleCheckPinyin = (e) => {
    e?.preventDefault();
    if (!current || result !== null) return;
    const ok =
      normalizePinyin(pinyinInput) === normalizePinyin(current.pinyin) ||
      pinyinInput.trim() === current.hanzi;
    setResult(ok ? 'correct' : 'wrong');
    if (ok) setScore((s) => s + 1);
    else onRecordMistake?.(current.id);
  };

  const handleToggleTile = (tileId) => {
    if (result !== null) return;
    setSelectedTileIds((prev) =>
      prev.includes(tileId) ? prev.filter((id) => id !== tileId) : [...prev, tileId]
    );
  };

  const handleCheckTiles = () => {
    if (!current || result !== null || selectedTileIds.length === 0) return;
    const assembled = selectedTileIds
      .map((id) => scrambledTiles.find((t) => t.id === id)?.text || '')
      .join('');
    const expected = targetTokens.join('');
    const ok = assembled === expected;
    setResult(ok ? 'correct' : 'wrong');
    if (ok) setScore((s) => s + 1);
    else onRecordMistake?.(current.id);
  };

  const handleNext = () => {
    if (index + 1 >= items.length) {
      setFinished(true);
      onComplete?.();
    } else {
      setIndex((i) => i + 1);
      setPinyinInput('');
      setSelectedTileIds([]);
      setResult(null);
    }
  };

  if (words.length === 0) {
    return (
      <div className="rounded-[12px] border border-[#E2E8F0] bg-white p-10 text-center shadow-sm">
        <p className="text-sm font-bold text-[#64748B]">
          {tr(lang, 'Không có từ vựng trong phạm vi này.', 'No vocabulary in this scope.')}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Top Mode Switcher & Progress */}
      <div className="rounded-[12px] border border-[#E2E8F0] bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-1">
            <button
              type="button"
              onClick={() => setSubMode('pinyin')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                subMode === 'pinyin'
                  ? 'bg-[#10B981] text-white shadow-sm'
                  : 'text-[#475569] hover:text-[#1E293B]'
              }`}
            >
              <Keyboard className="h-3.5 w-3.5" />
              {tr(lang, 'Nghe & Gõ Pinyin', 'Listen & Type Pinyin')}
            </button>
            <button
              type="button"
              onClick={() => setSubMode('tiles')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                subMode === 'tiles'
                  ? 'bg-[#10B981] text-white shadow-sm'
                  : 'text-[#475569] hover:text-[#1E293B]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              {tr(lang, 'Nghe & Ghép câu Hán', 'Listen & Build Sentence')}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-3 py-1 text-xs font-bold text-[#059669]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {tr(lang, 'Đúng:', 'Score:')} {score}/{items.length}
            </span>
            <button
              type="button"
              onClick={() => setSeed((s) => s + 1)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white px-3 py-1 text-xs font-semibold text-[#475569] hover:border-[#10B981] hover:text-[#059669]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {tr(lang, 'Bộ mới', 'New Set')}
            </button>
          </div>
        </div>

        <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
          <div
            className="h-full rounded-full bg-[#10B981] transition-all duration-300"
            style={{
              width: `${items.length > 0 ? Math.round(((index + (finished ? 1 : 0)) / items.length) * 100) : 0}%`,
            }}
          />
        </div>
      </div>

      {/* Finished Summary */}
      {finished ? (
        <div className="mx-auto max-w-xl rounded-[16px] border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#ECFDF5] text-[#10B981]">
            <Award className="h-9 w-9" />
          </div>
          <h3 className="mt-4 text-2xl font-extrabold text-[#1E293B]">
            {tr(lang, 'Hoàn thành bài Dictation!', 'Dictation Complete!')}
          </h3>
          <p className="mt-1.5 text-sm text-[#64748B]">
            {tr(
              lang,
              `Bạn trả lời chính xác ${score}/${items.length} câu (${Math.round((score / Math.max(1, items.length)) * 100)}%).`,
              `You answered ${score}/${items.length} correctly (${Math.round((score / Math.max(1, items.length)) * 100)}%).`
            )}
          </p>
          <button
            type="button"
            onClick={() => setSeed((s) => s + 1)}
            className="mt-5 inline-flex items-center gap-2 rounded-[10px] bg-[#10B981] px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#059669]"
          >
            <RefreshCw className="h-4 w-4" />
            {tr(lang, 'Luyện bộ tiếp theo', 'Practice Another Set')}
          </button>
        </div>
      ) : current ? (
        <div className="mx-auto max-w-2xl rounded-[16px] border border-[#E2E8F0] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-[#F1F5F9] px-3 py-1 text-xs font-bold text-[#475569]">
              {tr(lang, `Câu ${index + 1} / ${items.length}`, `Item ${index + 1} / ${items.length}`)}
            </span>

            {onToggleWordBookmark && (
              <button
                type="button"
                onClick={() => onToggleWordBookmark(current.id)}
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold transition ${
                  isStarred
                    ? 'border-amber-300 bg-amber-50 text-amber-600'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] hover:border-amber-300 hover:text-amber-500'
                }`}
              >
                <Star className={`h-3.5 w-3.5 ${isStarred ? 'fill-amber-400 text-amber-500' : ''}`} />
                <span>★</span>
              </button>
            )}
          </div>

          {/* Audio Player Prompt */}
          <div className="mt-4 flex flex-col items-center rounded-[14px] border border-[#E2E8F0] bg-[#F8FAFC] px-5 py-6 text-center">
            <button
              type="button"
              onClick={handlePlayAudio}
              className="inline-flex items-center gap-3 rounded-full bg-[#10B981] px-7 py-3.5 text-base font-bold text-white shadow-md transition hover:scale-[1.02] hover:bg-[#059669] active:scale-[0.98]"
            >
              <Volume2 className="h-6 w-6" />
              <span>
                {subMode === 'tiles'
                  ? tr(lang, 'Nghe câu tiếng Trung', 'Play Chinese Sentence')
                  : tr(lang, 'Nghe từ tiếng Trung', 'Play Chinese Word')}
              </span>
            </button>
            <p className="mt-3 text-sm font-semibold text-[#475569]">
              {tr(lang, 'Gợi ý nghĩa:', 'Meaning hint:')}{' '}
              <span className="text-[#1E293B]">
                {subMode === 'tiles' ? current.example_meaning : current.meaning}
              </span>
            </p>
          </div>

          {/* SUB-MODE A: TYPE PINYIN */}
          {subMode === 'pinyin' ? (
            <form onSubmit={handleCheckPinyin} className="mt-5 space-y-3">
              <label className="block text-xs font-bold text-[#64748B]">
                {tr(
                  lang,
                  'Gõ Pinyin bạn nghe được (có dấu hoặc không dấu đều được, VD: ni hao):',
                  'Type the Pinyin you heard (with or without tone marks, e.g. ni hao):'
                )}
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={pinyinInput}
                  disabled={result !== null}
                  onChange={(e) => setPinyinInput(e.target.value)}
                  placeholder="ni hao..."
                  autoComplete="off"
                  className="flex-1 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-base font-semibold text-[#1E293B] outline-none transition focus:border-[#10B981] focus:bg-white focus:ring-2 focus:ring-[#10B981]/20"
                />
                {result === null && (
                  <button
                    type="submit"
                    disabled={!pinyinInput.trim()}
                    className="rounded-[10px] bg-[#10B981] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#059669] disabled:opacity-50"
                  >
                    {tr(lang, 'Kiểm tra', 'Check')}
                  </button>
                )}
              </div>
            </form>
          ) : (
            /* SUB-MODE B: ARRANGE HANZI TILES */
            <div className="mt-5 space-y-4">
              {/* Answer Tray */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#64748B]">
                    {tr(lang, 'Câu bạn ghép:', 'Your sentence:')}
                  </span>
                  {selectedTileIds.length > 0 && result === null && (
                    <button
                      type="button"
                      onClick={() => setSelectedTileIds([])}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#64748B] hover:text-[#1E293B]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      {tr(lang, 'Xếp lại', 'Clear')}
                    </button>
                  )}
                </div>
                <div className="flex min-h-[60px] flex-wrap items-center gap-2 rounded-[12px] border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-3">
                  {selectedTileIds.length === 0 ? (
                    <span className="text-xs font-medium text-[#94A3B8]">
                      {tr(
                        lang,
                        'Bấm vào các thẻ chữ Hán bên dưới theo đúng thứ tự...',
                        'Tap the Hanzi tiles below in the right order...'
                      )}
                    </span>
                  ) : (
                    selectedTileIds.map((id) => {
                      const tile = scrambledTiles.find((t) => t.id === id);
                      if (!tile) return null;
                      return (
                        <button
                          key={`ans-${id}`}
                          type="button"
                          disabled={result !== null}
                          onClick={() => handleToggleTile(id)}
                          className="rounded-[10px] border border-[#10B981] bg-[#ECFDF5] px-3.5 py-2 font-hanzi text-lg font-bold text-[#065F46] shadow-xs transition hover:bg-[#D1FAE5]"
                        >
                          {tile.text}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Scrambled Tile Bank */}
              <div className="flex flex-wrap gap-2">
                {scrambledTiles.map((tile) => {
                  const used = selectedTileIds.includes(tile.id);
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      disabled={used || result !== null}
                      onClick={() => handleToggleTile(tile.id)}
                      className={`rounded-[10px] border px-4 py-2 font-hanzi text-lg font-bold transition ${
                        used
                          ? 'border-dashed border-[#E2E8F0] bg-[#F1F5F9] text-transparent'
                          : 'border-[#E2E8F0] bg-white text-[#1E293B] shadow-xs hover:border-[#10B981] hover:bg-[#ECFDF5]'
                      }`}
                    >
                      {tile.text}
                    </button>
                  );
                })}
              </div>

              {result === null && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={selectedTileIds.length !== targetTokens.length}
                    onClick={handleCheckTiles}
                    className="rounded-[10px] bg-[#10B981] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#059669] disabled:opacity-50"
                  >
                    {tr(lang, 'Kiểm tra câu', 'Check Sentence')}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Feedback Panel */}
          {result !== null && (
            <div
              className={`mt-5 rounded-[12px] border p-4 ${
                result === 'correct'
                  ? 'border-[#A7F3D0] bg-[#ECFDF5]'
                  : 'border-[#FECACA] bg-[#FEF2F2]'
              }`}
            >
              <div className="flex items-center gap-2">
                {result === 'correct' ? (
                  <CheckCircle2 className="h-5 w-5 text-[#059669]" />
                ) : (
                  <XCircle className="h-5 w-5 text-[#DC2626]" />
                )}
                <span
                  className={`text-sm font-extrabold ${
                    result === 'correct' ? 'text-[#059669]' : 'text-[#DC2626]'
                  }`}
                >
                  {result === 'correct'
                    ? tr(lang, 'Chính xác tuyệt đối!', 'Spot on!')
                    : tr(lang, 'Chưa chính xác! Đáp án chuẩn là:', 'Not quite! Correct answer:')}
                </span>
              </div>

              <div className="mt-3 rounded-[10px] border border-[#E2E8F0] bg-white p-3.5">
                <p className="font-hanzi text-2xl font-bold text-[#1E293B]">
                  {subMode === 'tiles' ? current.example_hanzi : current.hanzi}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-[#10B981]">
                  {subMode === 'tiles' ? current.example_pinyin : current.pinyin}
                </p>
                <p className="mt-1 text-sm text-[#475569]">
                  {subMode === 'tiles' ? current.example_meaning : current.meaning}
                </p>
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 rounded-[10px] bg-[#10B981] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#059669]"
                >
                  <span>
                    {index + 1 >= items.length
                      ? tr(lang, 'Xem kết quả', 'See Results')
                      : tr(lang, 'Câu tiếp theo', 'Next Item')}
                  </span>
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

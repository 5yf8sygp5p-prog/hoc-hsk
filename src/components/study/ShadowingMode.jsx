import React, { useEffect, useRef, useState } from 'react';
import {
  Headphones,
  Play,
  Square,
  Volume2,
  Mic,
  MicOff,
  Star,
  Eye,
  EyeOff,
  RotateCcw,
} from 'lucide-react';
import { SHADOWING_LESSONS } from '../../data/shadowingLessons';
import { speakChinese, stopSpeaking } from '../../utils/speech';
import { tr } from '../../data/i18n';
import YouTubeShadowingPlayer from './YouTubeShadowingPlayer';

export default function ShadowingMode({
  lang = 'vi',
  bookmarks,
  onToggleSentenceBookmark,
}) {
  const [shadowSource, setShadowSource] = useState('youtube'); // 'youtube' | 'audio'
  const [selectedLessonId, setSelectedLessonId] = useState(SHADOWING_LESSONS[0].id);
  const [speed, setSpeed] = useState(0.9);
  const [showPinyin, setShowPinyin] = useState(true);
  const [showMeaning, setShowMeaning] = useState(true);
  const [activeLineIdx, setActiveLineIdx] = useState(-1);
  const [isPlayingAll, setIsPlayingAll] = useState(false);

  // Voice Recorder state for shadowing practice
  const [isRecording, setIsRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState(null);
  const [recordError, setRecordError] = useState('');
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const playAllCancelledRef = useRef(false);

  const speeds = [
    { value: 0.75, label: tr(lang, '0.75x Chậm', '0.75x Slow') },
    { value: 0.9, label: tr(lang, '0.9x Chuẩn', '0.9x Natural') },
    { value: 1.05, label: tr(lang, '1.05x Nhanh', '1.05x Fast') },
  ];

  const lesson =
    SHADOWING_LESSONS.find((l) => l.id === selectedLessonId) || SHADOWING_LESSONS[0];

  useEffect(() => {
    return () => {
      playAllCancelledRef.current = true;
      stopSpeaking();
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    };
  }, [recordedUrl]);

  const stopPlayAll = () => {
    playAllCancelledRef.current = true;
    setIsPlayingAll(false);
    setActiveLineIdx(-1);
    stopSpeaking();
  };

  const handlePlayAll = async () => {
    if (isPlayingAll) {
      stopPlayAll();
      return;
    }
    playAllCancelledRef.current = false;
    setIsPlayingAll(true);

    for (let i = 0; i < lesson.lines.length; i += 1) {
      if (playAllCancelledRef.current) break;
      setActiveLineIdx(i);
      const line = lesson.lines[i];
      speakChinese(line.hanzi, { rate: speed });
      const estMs = Math.max(2200, Math.round((line.hanzi.length * 290) / speed) + 950);
      await new Promise((r) => setTimeout(r, estMs));
    }

    if (!playAllCancelledRef.current) {
      setIsPlayingAll(false);
      setActiveLineIdx(-1);
    }
  };

  const handlePlaySingle = (line, idx) => {
    playAllCancelledRef.current = true;
    setIsPlayingAll(false);
    setActiveLineIdx(idx);
    speakChinese(line.hanzi, { rate: speed });
  };

  const handleToggleRecord = async () => {
    setRecordError('');
    if (isRecording) {
      try {
        mediaRecorderRef.current?.stop();
      } catch {
        // ignore
      }
      setIsRecording(false);
      return;
    }

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setRecordError(
        tr(
          lang,
          'Trình duyệt không hỗ trợ ghi âm micro.',
          'Your browser does not support microphone recording.'
        )
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        if (recordedUrl) URL.revokeObjectURL(recordedUrl);
        setRecordedUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setRecordError(
        tr(
          lang,
          'Vui lòng cấp quyền Micro để ghi âm luyện nói Shadowing.',
          'Please grant microphone permission to record your Shadowing practice.'
        )
      );
    }
  };

  const savedSet = new Set((bookmarks?.sentences || []).map((s) => s.hanzi));

  return (
    <div className="space-y-5">
      {/* Source Mode Toggle: YouTube Synced vs Audio Dialogues */}
      <div className="inline-flex rounded-full border border-[#E2E8F0] bg-white p-1 shadow-xs">
        <button
          type="button"
          onClick={() => {
            stopPlayAll();
            setShadowSource('youtube');
          }}
          className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
            shadowSource === 'youtube'
              ? 'bg-[#10B981] text-white shadow-sm'
              : 'text-[#475569] hover:text-[#1E293B]'
          }`}
        >
          🎬 {tr(lang, 'YouTube Shadowing (Đồng bộ câu)', 'YouTube Shadowing (Synced)')}
        </button>
        <button
          type="button"
          onClick={() => setShadowSource('audio')}
          className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
            shadowSource === 'audio'
              ? 'bg-[#10B981] text-white shadow-sm'
              : 'text-[#475569] hover:text-[#1E293B]'
          }`}
        >
          🎧 {tr(lang, 'Hội thoại giọng chuẩn (6 bài)', 'Studio Audio Dialogues (6)')}
        </button>
      </div>

      {shadowSource === 'youtube' ? (
        <YouTubeShadowingPlayer
          lang={lang}
          bookmarks={bookmarks}
          onToggleSentenceBookmark={onToggleSentenceBookmark}
        />
      ) : (
      <>
      {/* Lesson Picker Strip */}
      <div className="rounded-[12px] border border-[#E2E8F0] bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-extrabold text-[#1E293B]">
              <Headphones className="h-5 w-5 text-[#10B981]" />
              {tr(
                lang,
                'Luyện nghe & Shadowing cơ bản (6 bài hội thoại)',
                'Basic Listening & Shadowing (6 Dialogues)'
              )}
            </h3>
            <p className="mt-1 text-xs text-[#64748B]">
              {tr(
                lang,
                'Nghe giọng chuẩn truyền cảm rồi đọc nhại theo ngay lập tức. Bạn có thể ghi âm giọng mình để nghe lại và đánh dấu ★ các câu khó vào Mục của tôi.',
                'Listen to expressive Mandarin pronunciation and repeat immediately. Record your own voice to compare tones and star ★ tricky sentences to My Stars.'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {speeds.map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => setSpeed(s.value)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                  speed === s.value
                    ? 'border-[#10B981] bg-[#ECFDF5] text-[#047857]'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] hover:border-[#CBD5E1]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {SHADOWING_LESSONS.map((item) => {
            const active = item.id === lesson.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  stopPlayAll();
                  setSelectedLessonId(item.id);
                }}
                className={`rounded-xl border p-3 text-left transition ${
                  active
                    ? 'border-[#10B981] bg-[#ECFDF5] ring-1 ring-[#10B981]/30'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#CBD5E1] hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-sm font-bold ${
                      active ? 'text-[#047857]' : 'text-[#1E293B]'
                    }`}
                  >
                    {lang === 'en' ? item.title_en : item.title}
                  </span>
                  <span className="shrink-0 rounded-full border border-[#E2E8F0] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#64748B]">
                    {tr(lang, `${item.lines.length} câu`, `${item.lines.length} lines`)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#64748B]">
                  {item.level} · {item.duration}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Shadowing Player & Recorder */}
      <div className="rounded-[12px] border border-[#E2E8F0] bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePlayAll}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white shadow-sm transition ${
                isPlayingAll
                  ? 'bg-rose-500 hover:bg-rose-600'
                  : 'bg-[#10B981] hover:bg-[#059669]'
              }`}
            >
              {isPlayingAll ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>
                {isPlayingAll
                  ? tr(lang, 'Dừng đọc cả bài', 'Stop Playing')
                  : tr(lang, 'Nghe cả bài (Shadowing)', 'Play Full Dialogue')}
              </span>
            </button>

            <button
              type="button"
              onClick={handleToggleRecord}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition ${
                isRecording
                  ? 'border-rose-300 bg-rose-50 text-rose-600 animate-pulse'
                  : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#1E293B] hover:border-[#10B981] hover:bg-[#ECFDF5] hover:text-[#047857]'
              }`}
            >
              {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              <span>
                {isRecording
                  ? tr(lang, 'Đang ghi âm... (Bấm dừng)', 'Recording... (Click to stop)')
                  : tr(lang, 'Ghi âm giọng đọc', 'Record Your Voice')}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPinyin((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#475569] hover:bg-white"
            >
              {showPinyin ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              Pinyin
            </button>
            <button
              type="button"
              onClick={() => setShowMeaning((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#475569] hover:bg-white"
            >
              {showMeaning ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              {lang === 'en' ? 'English' : 'Tiếng Việt'}
            </button>
          </div>
        </div>

        {recordError && (
          <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
            {recordError}
          </p>
        )}

        {recordedUrl && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3">
            <span className="text-xs font-bold text-[#047857]">
              {tr(
                lang,
                'Bản ghi âm của bạn (nghe lại để so sánh thanh điệu):',
                'Your voice recording (replay to compare tones):'
              )}
            </span>
            <div className="flex items-center gap-2">
              <audio controls src={recordedUrl} className="h-8" />
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(recordedUrl);
                  setRecordedUrl(null);
                }}
                className="rounded-lg p-1.5 text-[#047857] hover:bg-white"
                title={tr(lang, 'Xóa bản ghi', 'Delete recording')}
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Dialogue Lines */}
        <div className="mt-4 space-y-3">
          {lesson.lines.map((line, idx) => {
            const isCurrent = activeLineIdx === idx;
            const isSaved = savedSet.has(line.hanzi);

            return (
              <div
                key={line.id}
                className={`flex items-start justify-between gap-3 rounded-xl border p-4 transition ${
                  isCurrent
                    ? 'border-[#10B981] bg-[#ECFDF5]/80 shadow-sm'
                    : 'border-[#E2E8F0] bg-[#F8FAFC]/60 hover:bg-white'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                      line.speaker === 'A'
                        ? 'bg-[#10B981] text-white'
                        : 'bg-[#3B82F6] text-white'
                    }`}
                  >
                    {line.speaker}
                  </span>

                  <div>
                    <p className="font-hanzi text-xl font-bold text-[#1E293B]">{line.hanzi}</p>
                    {showPinyin && (
                      <p className="mt-0.5 text-sm font-semibold text-[#059669]">{line.pinyin}</p>
                    )}
                    {showMeaning && (
                      <p className="mt-1 text-sm text-[#475569]">
                        {lang === 'en' ? line.en : line.vi}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handlePlaySingle(line, idx)}
                    title={tr(lang, 'Nghe câu này', 'Play this line')}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#10B981] transition hover:border-[#10B981] hover:bg-[#ECFDF5]"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>

                  {onToggleSentenceBookmark && (
                    <button
                      type="button"
                      onClick={() =>
                        onToggleSentenceBookmark({
                          id: line.id,
                          hanzi: line.hanzi,
                          pinyin: line.pinyin,
                          meaning: line.vi,
                          meaning_en: line.en,
                          source: lang === 'en' ? lesson.title_en : lesson.title,
                        })
                      }
                      title={
                        isSaved
                          ? tr(lang, 'Bỏ dấu ★ câu này', 'Remove ★ from sentence')
                          : tr(lang, 'Đánh dấu ★ vào Mục của tôi', 'Star ★ to My Stars')
                      }
                      className={`flex h-9 w-9 items-center justify-center rounded-lg border transition ${
                        isSaved
                          ? 'border-amber-300 bg-amber-50 text-amber-500'
                          : 'border-[#E2E8F0] bg-white text-[#94A3B8] hover:border-amber-300 hover:text-amber-500'
                      }`}
                    >
                      <Star className={`h-4 w-4 ${isSaved ? 'fill-amber-400' : ''}`} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      </>
      )}
    </div>
  );
}

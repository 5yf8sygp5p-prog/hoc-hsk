import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Pause,
  Play,
  Plus,
  Repeat,
  RotateCcw,
  Star,
  Trash2,
  Volume2,
  X,
  Youtube,
} from 'lucide-react';
import {
  YOUTUBE_SHADOWING_LESSONS,
  extractYouTubeId,
  formatSec,
  loadCustomYouTubeLessons,
  parseSubtitleText,
  saveCustomYouTubeLessons,
} from '../../data/youtubeShadowing';
import { speakChinese } from '../../utils/speech';
import { tr } from '../../data/i18n';

const SPEEDS = [0.75, 0.9, 1];

function ensureYouTubeApiReady(callback) {
  if (typeof window === 'undefined') return;
  if (window.YT && window.YT.Player) {
    callback();
    return;
  }
  if (!window.__hskYtReadyQueue) {
    window.__hskYtReadyQueue = [];
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prev === 'function') prev();
      const q = window.__hskYtReadyQueue || [];
      window.__hskYtReadyQueue = [];
      q.forEach((fn) => fn());
    };
  }
  window.__hskYtReadyQueue.push(callback);
  if (!document.getElementById('youtube-iframe-api-script')) {
    const tag = document.createElement('script');
    tag.id = 'youtube-iframe-api-script';
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
  }
}

export default function YouTubeShadowingPlayer({
  lang = 'vi',
  bookmarks,
  onToggleSentenceBookmark,
}) {
  const [customLessons, setCustomLessons] = useState(() => loadCustomYouTubeLessons());
  const allLessons = useMemo(
    () => [...YOUTUBE_SHADOWING_LESSONS, ...customLessons],
    [customLessons]
  );

  const [selectedId, setSelectedId] = useState(YOUTUBE_SHADOWING_LESSONS[0].id);
  const [speed, setSpeed] = useState(0.9);
  const [loopSegment, setLoopSegment] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeSegIdx, setActiveSegIdx] = useState(0);
  const [playerReady, setPlayerReady] = useState(false);

  // Import custom YouTube + SRT/Text modal
  const [showImport, setShowImport] = useState(false);
  const [ytUrlInput, setYtUrlInput] = useState('');
  const [ytTitleInput, setYtTitleInput] = useState('');
  const [srtInput, setSrtInput] = useState('');
  const [importError, setImportError] = useState('');

  // Voice Recorder for shadowing comparison
  const [isRecording, setIsRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState(null);
  const [recordError, setRecordError] = useState('');
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const playerHostRef = useRef(null);
  const playerRef = useRef(null);
  const segRefs = useRef([]);
  const loopRef = useRef(loopSegment);
  const activeSegIdxRef = useRef(activeSegIdx);

  const lesson = allLessons.find((l) => l.id === selectedId) || allLessons[0];
  const lessonRef = useRef(lesson);

  useEffect(() => {
    loopRef.current = loopSegment;
  }, [loopSegment]);

  useEffect(() => {
    activeSegIdxRef.current = activeSegIdx;
  }, [activeSegIdx]);

  useEffect(() => {
    lessonRef.current = lesson;
  }, [lesson]);

  // Initialize YouTube IFrame Player
  useEffect(() => {
    let destroyed = false;
    const mountPlayer = () => {
      if (destroyed || !playerHostRef.current || !window.YT?.Player) return;
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
      }
      setPlayerReady(false);
      playerRef.current = new window.YT.Player(playerHostRef.current, {
        videoId: lesson.videoId,
        width: '100%',
        height: '100%',
        playerVars: {
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
        },
        events: {
          onReady: (e) => {
            if (destroyed) return;
            setPlayerReady(true);
            try {
              e.target.setPlaybackRate(speed);
            } catch {
              // ignore
            }
          },
          onStateChange: (e) => {
            if (destroyed) return;
            const YTState = window.YT?.PlayerState;
            setIsPlaying(e.data === YTState?.PLAYING);
          },
        },
      });
    };

    ensureYouTubeApiReady(mountPlayer);

    return () => {
      destroyed = true;
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
        playerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.videoId]);

  // Update playback rate when speed changes
  useEffect(() => {
    if (playerReady && playerRef.current?.setPlaybackRate) {
      try {
        playerRef.current.setPlaybackRate(speed);
      } catch {
        // ignore
      }
    }
  }, [speed, playerReady]);

  // Real-time sentence sync & single-segment loop polling (every 200ms)
  useEffect(() => {
    const timer = window.setInterval(() => {
      const p = playerRef.current;
      if (!p || typeof p.getCurrentTime !== 'function') return;
      const YTState = window.YT?.PlayerState;
      if (p.getPlayerState?.() !== YTState?.PLAYING) return;

      const t = p.getCurrentTime();
      const segs = lessonRef.current?.segments || [];
      if (segs.length === 0) return;

      const curIdx = activeSegIdxRef.current;
      const curSeg = segs[curIdx];

      if (loopRef.current && curSeg && t >= curSeg.end) {
        p.seekTo(curSeg.start, true);
        return;
      }

      const foundIdx = segs.findIndex((s) => t >= s.start && t < s.end);
      if (foundIdx !== -1 && foundIdx !== curIdx) {
        setActiveSegIdx(foundIdx);
        segRefs.current[foundIdx]?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      }
    }, 200);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    return () => {
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    };
  }, [recordedUrl]);

  const handleSeekSegment = (seg, idx) => {
    setActiveSegIdx(idx);
    if (playerRef.current?.seekTo) {
      try {
        playerRef.current.seekTo(seg.start, true);
        playerRef.current.playVideo();
      } catch {
        // ignore
      }
    }
  };

  const handleTogglePlay = () => {
    const p = playerRef.current;
    if (!p) return;
    try {
      if (isPlaying) p.pauseVideo();
      else p.playVideo();
    } catch {
      // ignore
    }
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
        tr(lang, 'Trình duyệt không hỗ trợ ghi âm micro.', 'Microphone recording is not supported.')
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
          'Vui lòng cấp quyền Micro để ghi âm nhại theo video.',
          'Please allow microphone access to record your shadowing.'
        )
      );
    }
  };

  const handleImportSubmit = (e) => {
    e.preventDefault();
    setImportError('');
    const videoId = extractYouTubeId(ytUrlInput);
    if (!videoId) {
      setImportError(
        tr(
          lang,
          'Link YouTube không hợp lệ. Dán link dạng youtube.com/watch?v=... hoặc youtu.be/...',
          'Invalid YouTube URL. Paste a youtube.com/watch?v=... or youtu.be/... link.'
        )
      );
      return;
    }
    const segments = parseSubtitleText(srtInput);
    if (segments.length === 0) {
      setImportError(
        tr(
          lang,
          'Vui lòng dán ít nhất 1 dòng phụ đề (SRT hoặc dạng: 0:05 | 你好 | nǐ hǎo | Xin chào).',
          'Please paste at least 1 subtitle line (SRT or: 0:05 | 你好 | nǐ hǎo | Hello).'
        )
      );
      return;
    }

    const newLesson = {
      id: `custom-yt-${Date.now()}`,
      videoId,
      title: ytTitleInput.trim() || `YouTube (${videoId})`,
      title_en: ytTitleInput.trim() || `YouTube (${videoId})`,
      level: 'Custom',
      isCustom: true,
      segments,
    };

    const next = [newLesson, ...customLessons];
    setCustomLessons(next);
    saveCustomYouTubeLessons(next);
    setSelectedId(newLesson.id);
    setActiveSegIdx(0);
    setShowImport(false);
    setYtUrlInput('');
    setYtTitleInput('');
    setSrtInput('');
  };

  const handleDeleteCustom = (id, e) => {
    e.stopPropagation();
    const next = customLessons.filter((l) => l.id !== id);
    setCustomLessons(next);
    saveCustomYouTubeLessons(next);
    if (selectedId === id) {
      setSelectedId(YOUTUBE_SHADOWING_LESSONS[0].id);
      setActiveSegIdx(0);
    }
  };

  const savedSet = new Set((bookmarks?.sentences || []).map((s) => s.hanzi));

  return (
    <div className="space-y-4">
      {/* Lesson Picker + Import Custom YouTube Button */}
      <div className="rounded-[12px] border border-[#E2E8F0] bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-base font-extrabold text-[#1E293B]">
              <Youtube className="h-5 w-5 text-rose-500" />
              {tr(lang, 'YouTube Shadowing — Đồng bộ từng câu', 'YouTube Shadowing — Sentence Sync')}
            </h3>
            <p className="mt-0.5 text-xs text-[#64748B]">
              {tr(
                lang,
                'Bấm vào bất kỳ câu nào bên phải để tua video tới đúng giây đó, bật Lặp 1 câu và ghi âm so sánh.',
                'Click any sentence on the right to seek to that exact second, toggle Loop, and record your voice.'
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowImport(true)}
            className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#10B981] px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#059669]"
          >
            <Plus className="h-4 w-4" />
            <span>
              {tr(lang, 'Nhập link YouTube + SRT', 'Import YouTube + SRT')}
            </span>
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {allLessons.map((item) => {
            const active = item.id === lesson.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedId(item.id);
                  setActiveSegIdx(0);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'border-[#10B981] bg-[#ECFDF5] text-[#059669]'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1] hover:bg-white'
                }`}
              >
                <span>{lang === 'en' ? item.title_en : item.title}</span>
                {item.isCustom && (
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(e) => handleDeleteCustom(item.id, e)}
                    className="ml-1 rounded-full p-0.5 text-rose-500 hover:bg-rose-100"
                    title={tr(lang, 'Xóa video này', 'Remove video')}
                  >
                    <Trash2 className="h-3 w-3" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split View: Left = YouTube Player + Controls, Right = Synced Transcript */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,52%)_minmax(0,48%)]">
        {/* LEFT COLUMN: Video & Controls */}
        <div className="space-y-3 rounded-[12px] border border-[#E2E8F0] bg-white p-4 shadow-sm">
          <div className="relative aspect-video w-full overflow-hidden rounded-[12px] bg-slate-950">
            <div ref={playerHostRef} className="h-full w-full" />
          </div>

          {/* Quick Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#10B981] px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#059669]"
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                <span>{isPlaying ? tr(lang, 'Tạm dừng', 'Pause') : tr(lang, 'Phát video', 'Play')}</span>
              </button>

              <button
                type="button"
                onClick={() => setLoopSegment((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-[10px] border px-3 py-2 text-xs font-bold transition ${
                  loopSegment
                    ? 'border-[#10B981] bg-[#ECFDF5] text-[#059669]'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-white'
                }`}
              >
                <Repeat className="h-3.5 w-3.5" />
                <span>
                  {loopSegment
                    ? tr(lang, 'Đang lặp 1 câu', 'Looping 1 Line')
                    : tr(lang, 'Lặp 1 câu', 'Loop Line')}
                </span>
              </button>
            </div>

            <div className="flex items-center gap-1">
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSpeed(s)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                    speed === s
                      ? 'border-[#10B981] bg-[#ECFDF5] text-[#059669]'
                      : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] hover:bg-white'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>

          {/* Voice Recorder Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] p-3">
            <button
              type="button"
              onClick={handleToggleRecord}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                isRecording
                  ? 'animate-pulse border-rose-300 bg-rose-50 text-rose-600'
                  : 'border-[#E2E8F0] bg-white text-[#1E293B] hover:border-[#10B981] hover:text-[#059669]'
              }`}
            >
              {isRecording ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
              <span>
                {isRecording
                  ? tr(lang, 'Đang ghi âm... (Dừng)', 'Recording... (Stop)')
                  : tr(lang, 'Ghi âm giọng nhại', 'Record Shadowing')}
              </span>
            </button>

            {recordedUrl && (
              <div className="flex items-center gap-1.5">
                <audio controls src={recordedUrl} className="h-8 max-w-[200px]" />
                <button
                  type="button"
                  onClick={() => {
                    URL.revokeObjectURL(recordedUrl);
                    setRecordedUrl(null);
                  }}
                  className="rounded-lg p-1 text-[#64748B] hover:bg-white hover:text-[#1E293B]"
                  title={tr(lang, 'Xóa bản ghi', 'Delete recording')}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
          {recordError && <p className="text-xs font-medium text-rose-600">{recordError}</p>}
        </div>

        {/* RIGHT COLUMN: Scrollable Synced Transcript */}
        <div className="flex flex-col rounded-[12px] border border-[#E2E8F0] bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between border-b border-[#F1F5F9] pb-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
              {tr(lang, `Transcript (${lesson.segments.length} câu)`, `Transcript (${lesson.segments.length} lines)`)}
            </span>
            <span className="text-[11px] font-semibold text-[#10B981]">
              {tr(lang, 'Bấm câu để tua đúng giây', 'Click line to seek')}
            </span>
          </div>

          <div className="max-h-[430px] space-y-2 overflow-y-auto pr-1">
            {lesson.segments.map((seg, idx) => {
              const isActive = idx === activeSegIdx;
              const isSaved = savedSet.has(seg.hanzi);

              return (
                <div
                  key={seg.id || idx}
                  ref={(el) => {
                    segRefs.current[idx] = el;
                  }}
                  onClick={() => handleSeekSegment(seg, idx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSeekSegment(seg, idx);
                    }
                  }}
                  className={`flex cursor-pointer items-start justify-between gap-2.5 rounded-[10px] border p-3 text-left transition ${
                    isActive
                      ? 'border-[#10B981] bg-[#ECFDF5] ring-1 ring-[#10B981]/30'
                      : 'border-[#E2E8F0] bg-[#F8FAFC]/70 hover:border-[#CBD5E1] hover:bg-white'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                          isActive ? 'bg-[#10B981] text-white' : 'bg-[#E2E8F0] text-[#475569]'
                        }`}
                      >
                        {formatSec(seg.start)}–{formatSec(seg.end)}
                      </span>
                    </div>
                    <p className="mt-1 font-hanzi text-base font-bold text-[#1E293B] sm:text-lg">
                      {seg.hanzi}
                    </p>
                    {seg.pinyin && (
                      <p className="text-xs font-semibold text-[#059669]">{seg.pinyin}</p>
                    )}
                    {(lang === 'en' ? seg.en : seg.vi) && (
                      <p className="mt-0.5 text-xs text-[#475569]">
                        {lang === 'en' ? seg.en : seg.vi}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-col gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakChinese(seg.hanzi, { rate: speed });
                      }}
                      title={tr(lang, 'Nghe phát âm mẫu TTS', 'Play TTS voice')}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#10B981] hover:border-[#10B981]"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>

                    {onToggleSentenceBookmark && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleSentenceBookmark({
                            id: seg.id || `yt-${idx}`,
                            hanzi: seg.hanzi,
                            pinyin: seg.pinyin,
                            meaning: seg.vi,
                            meaning_en: seg.en,
                            source: lang === 'en' ? lesson.title_en : lesson.title,
                          });
                        }}
                        title={tr(lang, 'Đánh dấu ★', 'Star ★')}
                        className={`flex h-7 w-7 items-center justify-center rounded-lg border transition ${
                          isSaved
                            ? 'border-amber-300 bg-amber-50 text-amber-500'
                            : 'border-[#E2E8F0] bg-white text-[#94A3B8] hover:border-amber-300 hover:text-amber-500'
                        }`}
                      >
                        <Star className={`h-3.5 w-3.5 ${isSaved ? 'fill-amber-400' : ''}`} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Import Custom YouTube + SRT/Text Modal */}
      {showImport && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
          onClick={() => setShowImport(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[16px] border border-[#E2E8F0] bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-base font-extrabold text-[#1E293B]">
                <Youtube className="h-5 w-5 text-rose-500" />
                {tr(lang, 'Thêm video YouTube & Phụ đề (SRT / Text)', 'Import YouTube Video & Subtitles')}
              </h3>
              <button
                type="button"
                onClick={() => setShowImport(false)}
                className="rounded-lg p-1 text-[#94A3B8] hover:bg-[#F1F5F9] hover:text-[#1E293B]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleImportSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#475569]">
                  {tr(lang, 'Link YouTube (hoặc Video ID)', 'YouTube URL (or Video ID)')}
                </label>
                <input
                  type="text"
                  value={ytUrlInput}
                  onChange={(e) => setYtUrlInput(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="mt-1 w-full rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#1E293B] outline-none focus:border-[#10B981] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#475569]">
                  {tr(lang, 'Tiêu đề bài học', 'Lesson Title')}
                </label>
                <input
                  type="text"
                  value={ytTitleInput}
                  onChange={(e) => setYtTitleInput(e.target.value)}
                  placeholder={tr(lang, 'VD: Hội thoại quán cà phê HSK 1', 'e.g. HSK 1 Cafe Dialogue')}
                  className="mt-1 w-full rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#1E293B] outline-none focus:border-[#10B981] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#475569]">
                  {tr(lang, 'Dán phụ đề (.srt hoặc mỗi dòng: 0:05 | Chữ Hán | Pinyin | Nghĩa)', 'Paste Subtitles (.srt or lines: 0:05 | Hanzi | Pinyin | Meaning)')}
                </label>
                <textarea
                  rows={6}
                  value={srtInput}
                  onChange={(e) => setSrtInput(e.target.value)}
                  placeholder={'0:00 | 你好！ | Nǐ hǎo! | Xin chào!\n0:05 | 请问你叫什么名字？ | Qǐngwèn nǐ jiào shénme míngzi? | Bạn tên là gì?'}
                  className="mt-1 w-full rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] p-3 font-mono text-xs text-[#1E293B] outline-none focus:border-[#10B981] focus:bg-white"
                />
              </div>

              {importError && (
                <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
                  {importError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowImport(false)}
                  className="rounded-[10px] border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-bold text-[#475569] hover:bg-[#F8FAFC]"
                >
                  {tr(lang, 'Hủy', 'Cancel')}
                </button>
                <button
                  type="submit"
                  className="rounded-[10px] bg-[#10B981] px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#059669]"
                >
                  {tr(lang, 'Lưu & Bắt đầu Shadowing', 'Save & Start Shadowing')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

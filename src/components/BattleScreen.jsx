import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  LogOut,
  RotateCcw,
  Home,
  Trophy,
  Skull,
  Clock,
  CheckCircle2,
  Sparkles,
  Zap,
} from 'lucide-react';
import BattleArena from '../scene/BattleArena';
import soundEngine from '../audio/soundEngine';
import allHsk1Words from '../data/hsk1.json';
import { speakChinese } from '../utils/speech';

const MAX_HP = 100;
const QUESTION_DURATION_MS = 10000;
const MATCHING_DURATION_MS = 1200;
const KO_DURATION_MS = 1400;
const SKILL_CALLOUT_DURATION_MS = 1150;

const SKILL_CALLOUT_THEMES = {
  swordsman: {
    heroLabel: 'Blossom',
    skillName: 'Hơi Thở Băng Giá!',
    from: '#F45BA0',
    to: '#38BDF8',
  },
  archer: {
    heroLabel: 'Bubbles',
    skillName: 'Sóng Âm Siêu Thanh!',
    from: '#0EA5E9',
    to: '#60A5FA',
  },
  mage: {
    heroLabel: 'Bliss',
    skillName: 'Lôi Điện Tím!',
    from: '#9333EA',
    to: '#C084FC',
  },
  monk: {
    heroLabel: 'Buttercup',
    skillName: 'Cú Đấm Siêu Lực!',
    from: '#16A34A',
    to: '#4ADE80',
  },
};

const DEFAULT_PLAYER_HERO = {
  id: 'swordsman',
  name: 'Kiếm khách',
  hanziTitle: '剑客',
  skillName: 'Nhất Kiếm Đoạt Hồn',
};

const DEFAULT_BOT_HERO = {
  id: 'mage',
  name: 'Pháp sư',
  hanziTitle: '法师',
  skillName: 'Ngũ Hành Trận Pháp',
};

function formatTime(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildQuestion(primaryPool, fallbackPool, questionIndex, lastWordId) {
  const source = primaryPool.length > 0 ? primaryPool : fallbackPool;
  let candidates = source;
  if (source.length > 1 && lastWordId != null) {
    const filtered = source.filter((w) => w.id !== lastWordId);
    if (filtered.length > 0) candidates = filtered;
  }

  const target = candidates[Math.floor(Math.random() * candidates.length)];
  const mode = questionIndex % 2 === 0 ? 'hanzi-to-meaning' : 'meaning-to-hanzi';

  const distractors = [];
  const usedIds = new Set([target.id]);
  const usedHanzi = new Set([target.hanzi]);
  const usedMeanings = new Set([target.meaning]);

  const tryAddFrom = (pool) => {
    const shuffled = shuffleArray(pool);
    for (const word of shuffled) {
      if (distractors.length >= 3) break;
      if (
        usedIds.has(word.id) ||
        usedHanzi.has(word.hanzi) ||
        usedMeanings.has(word.meaning)
      ) {
        continue;
      }
      usedIds.add(word.id);
      usedHanzi.add(word.hanzi);
      usedMeanings.add(word.meaning);
      distractors.push(word);
    }
  };

  tryAddFrom(primaryPool);
  if (distractors.length < 3) {
    tryAddFrom(fallbackPool);
  }

  const options = shuffleArray([target, ...distractors]);

  return {
    id: `${questionIndex}-${target.id}-${Date.now()}`,
    index: questionIndex,
    mode,
    target,
    options,
  };
}

export default function BattleScreen({
  playerHero: playerHeroProp,
  botHero: botHeroProp,
  playerSkin = 'classic',
  botSkin = 'classic',
  arenaBg = 'starry',
  playerName = null,
  lang = 'vi',
  scope,
  scopeWords,
  onExitToLobby,
}) {
  const playerHero = playerHeroProp || DEFAULT_PLAYER_HERO;
  const botHero = botHeroProp || DEFAULT_BOT_HERO;

  const wordPool = useMemo(() => {
    if (Array.isArray(scopeWords) && scopeWords.length > 0) {
      return scopeWords;
    }
    return allHsk1Words;
  }, [scopeWords]);

  // Core battle state
  const [phase, setPhase] = useState('matching'); // 'matching' | 'countdown' | 'playing' | 'ko' | 'result'
  const [countdownText, setCountdownText] = useState('3');
  const [playerHp, setPlayerHp] = useState(MAX_HP);
  const [botHp, setBotHp] = useState(MAX_HP);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [muted, setMuted] = useState(() => soundEngine.isMuted());

  // Question state
  const [question, setQuestion] = useState(null);
  const [questionProgress, setQuestionProgress] = useState(100);
  const [selectedOptionId, setSelectedOptionId] = useState(null);
  const [answerFeedback, setAnswerFeedback] = useState(null); // null | 'correct' | 'wrong' | 'timeout' | 'bot-stole'
  const [botStoleBanner, setBotStoleBanner] = useState(false);

  // Stats & visuals
  const [correctCount, setCorrectCount] = useState(0);
  const [isVictory, setIsVictory] = useState(false);
  const [damagePopups, setDamagePopups] = useState([]);
  const [skillCallout, setSkillCallout] = useState(null);

  // Refs for synchronous access inside timers/callbacks
  const containerRef = useRef(null);
  const arenaRef = useRef(null);
  const phaseRef = useRef(phase);
  const playerHpRef = useRef(MAX_HP);
  const botHpRef = useRef(MAX_HP);
  const questionRef = useRef(null);
  const questionIndexRef = useRef(0);
  const lastWordIdRef = useRef(null);
  const questionResolvedRef = useRef(false);
  const remainingMsRef = useRef(QUESTION_DURATION_MS);

  // Managed timers
  const timeoutsRef = useRef(new Set());
  const matchIntervalRef = useRef(null);
  const botTimeoutRef = useRef(null);
  const skillCalloutTimeoutRef = useRef(null);
  const rafRef = useRef(null);
  const popupIdRef = useRef(0);
  const skillCalloutIdRef = useRef(0);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const scheduleTimeout = useCallback((fn, delay) => {
    const id = window.setTimeout(() => {
      timeoutsRef.current.delete(id);
      fn();
    }, delay);
    timeoutsRef.current.add(id);
    return id;
  }, []);

  const clearQuestionTimers = useCallback(() => {
    if (rafRef.current != null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (botTimeoutRef.current != null) {
      window.clearTimeout(botTimeoutRef.current);
      botTimeoutRef.current = null;
    }
  }, []);

  const clearAllTimers = useCallback(() => {
    clearQuestionTimers();
    if (matchIntervalRef.current != null) {
      window.clearInterval(matchIntervalRef.current);
      matchIntervalRef.current = null;
    }
    if (skillCalloutTimeoutRef.current != null) {
      window.clearTimeout(skillCalloutTimeoutRef.current);
      skillCalloutTimeoutRef.current = null;
    }
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current.clear();
  }, [clearQuestionTimers]);

  const triggerSkillCallout = useCallback((side, hero) => {
    if (skillCalloutTimeoutRef.current != null) {
      window.clearTimeout(skillCalloutTimeoutRef.current);
      skillCalloutTimeoutRef.current = null;
    }

    const theme = SKILL_CALLOUT_THEMES[hero?.id] || SKILL_CALLOUT_THEMES.swordsman;
    const id = ++skillCalloutIdRef.current;

    setSkillCallout({
      id,
      side,
      attackerName: hero?.name || theme.heroLabel,
      skillName: theme.skillName,
      from: theme.from,
      to: theme.to,
    });

    skillCalloutTimeoutRef.current = window.setTimeout(() => {
      skillCalloutTimeoutRef.current = null;
      setSkillCallout((prev) => (prev && prev.id === id ? null : prev));
    }, SKILL_CALLOUT_DURATION_MS);
  }, []);

  const spawnDamagePopup = useCallback((side, amount) => {
    const id = ++popupIdRef.current;
    setDamagePopups((prev) => [...prev, { id, side, amount }]);
    scheduleTimeout(() => {
      setDamagePopups((prev) => prev.filter((item) => item.id !== id));
    }, 950);
  }, [scheduleTimeout]);

  // Trigger KO -> Result end sequence
  const triggerKO = useCallback(
    (playerWon) => {
      if (phaseRef.current === 'ko' || phaseRef.current === 'result') return;
      clearAllTimers();
      phaseRef.current = 'ko';
      setPhase('ko');
      setIsVictory(playerWon);
      setBotStoleBanner(false);
      setSkillCallout(null);

      const loserSide = playerWon ? 'bot' : 'player';
      try {
        arenaRef.current?.playKO?.(loserSide);
      } catch {
        // Ignore arena animation error
      }
      soundEngine.playKO(playerWon);

      scheduleTimeout(() => {
        phaseRef.current = 'result';
        setPhase('result');
      }, KO_DURATION_MS);
    },
    [clearAllTimers, scheduleTimeout]
  );

  // Ref for loadNextQuestion to break mutual recursion with Bot AI / timeout
  const loadNextQuestionRef = useRef(null);

  const applyBotAttack = useCallback(
    (reason) => {
      const dmg = 15 + Math.floor(Math.random() * 6); // 15-20
      triggerSkillCallout('bot', botHero);
      try {
        arenaRef.current?.playAttack?.('bot', botHero.id);
      } catch {
        // Ignore arena error
      }

      if (reason === 'bot-stole') {
        soundEngine.playAttack(botHero.id);
        setBotStoleBanner(true);
      }

      scheduleTimeout(() => {
        try {
          arenaRef.current?.playHit?.('player');
        } catch {
          // Ignore arena error
        }
        soundEngine.playHit();

        const nextHp = Math.max(0, playerHpRef.current - dmg);
        playerHpRef.current = nextHp;
        setPlayerHp(nextHp);
        spawnDamagePopup('player', dmg);

        if (nextHp <= 0) {
          scheduleTimeout(() => triggerKO(false), 320);
        } else {
          scheduleTimeout(() => {
            if (phaseRef.current === 'playing') {
              loadNextQuestionRef.current?.();
            }
          }, 720);
        }
      }, 150);
    },
    [botHero, scheduleTimeout, spawnDamagePopup, triggerKO, triggerSkillCallout]
  );

  const loadNextQuestion = useCallback(() => {
    if (phaseRef.current !== 'playing') return;

    clearQuestionTimers();
    questionResolvedRef.current = false;
    remainingMsRef.current = QUESTION_DURATION_MS;

    const idx = questionIndexRef.current++;
    const nextQ = buildQuestion(wordPool, allHsk1Words, idx, lastWordIdRef.current);
    lastWordIdRef.current = nextQ.target.id;
    questionRef.current = nextQ;

    setQuestion(nextQ);
    setSelectedOptionId(null);
    setAnswerFeedback(null);
    setBotStoleBanner(false);
    setQuestionProgress(100);

    // Start smooth 10s horizontal timer bar
    const startTime = performance.now();
    const tick = (now) => {
      if (phaseRef.current !== 'playing' || questionResolvedRef.current) return;
      const elapsed = now - startTime;
      const remaining = Math.max(0, QUESTION_DURATION_MS - elapsed);
      remainingMsRef.current = remaining;
      setQuestionProgress((remaining / QUESTION_DURATION_MS) * 100);

      if (remaining <= 0) {
        questionResolvedRef.current = true;
        clearQuestionTimers();
        setAnswerFeedback('timeout');
        soundEngine.playWrong();
        applyBotAttack('timeout');
        return;
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };
    rafRef.current = window.requestAnimationFrame(tick);

    // Schedule Bot AI response (3500-6000ms, ~70% accuracy)
    const botDelay = 3500 + Math.random() * 2500;
    botTimeoutRef.current = window.setTimeout(() => {
      botTimeoutRef.current = null;
      if (phaseRef.current !== 'playing' || questionResolvedRef.current) return;

      const botIsCorrect = Math.random() < 0.7;
      if (!botIsCorrect) return;

      questionResolvedRef.current = true;
      clearQuestionTimers();
      setAnswerFeedback('bot-stole');
      applyBotAttack('bot-stole');
    }, botDelay);
  }, [applyBotAttack, clearQuestionTimers, wordPool]);

  useEffect(() => {
    loadNextQuestionRef.current = loadNextQuestion;
  }, [loadNextQuestion]);

  // Start Countdown -> Playing sequence
  const startCountdownSequence = useCallback(() => {
    clearAllTimers();
    phaseRef.current = 'countdown';
    setPhase('countdown');
    setCountdownText('3');
    soundEngine.playCountdown(false);

    scheduleTimeout(() => {
      setCountdownText('2');
      soundEngine.playCountdown(false);
    }, 800);

    scheduleTimeout(() => {
      setCountdownText('1');
      soundEngine.playCountdown(false);
    }, 1600);

    scheduleTimeout(() => {
      setCountdownText('CHIẾN!');
      soundEngine.playCountdown(true);
    }, 2400);

    scheduleTimeout(() => {
      phaseRef.current = 'playing';
      setPhase('playing');

      matchIntervalRef.current = window.setInterval(() => {
        if (phaseRef.current === 'playing') {
          setElapsedSec((prev) => prev + 1);
        }
      }, 1000);

      loadNextQuestionRef.current?.();
    }, 2900);
  }, [clearAllTimers, scheduleTimeout]);

  // Initialize 3D BattleArena once for the current hero pair
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    let arena = null;
    try {
      arena = new BattleArena(el, {
        playerClass: playerHero.id,
        botClass: botHero.id,
        playerSkin,
        botSkin,
        arenaBg,
      });
      arenaRef.current = arena;
      arena.playIdle?.();
    } catch {
      arenaRef.current = null;
    }

    return () => {
      try {
        arena?.dispose?.();
      } catch {
        // Ignore dispose errors
      }
      arenaRef.current = null;
    };
  }, [playerHero.id, botHero.id, playerSkin, botSkin, arenaBg]);

  // Initial entry sequence: Matching (1.2s) -> Countdown -> Playing
  useEffect(() => {
    phaseRef.current = 'matching';
    setPhase('matching');

    scheduleTimeout(() => {
      startCountdownSequence();
    }, MATCHING_DURATION_MS);

    return () => {
      clearAllTimers();
    };
  }, [clearAllTimers, scheduleTimeout, startCountdownSequence]);

  // Player selects an answer
  const handleSelectOption = useCallback(
    (option) => {
      if (phaseRef.current !== 'playing' || questionResolvedRef.current) return;
      const currentQ = questionRef.current;
      if (!currentQ) return;

      questionResolvedRef.current = true;
      clearQuestionTimers();
      setSelectedOptionId(option.id);

      const isCorrect = option.id === currentQ.target.id;

      if (isCorrect) {
        setAnswerFeedback('correct');
        setCorrectCount((prev) => prev + 1);

        // Faster answer = higher damage (15 to 25 HP)
        const speedRatio = Math.max(
          0,
          Math.min(1, remainingMsRef.current / QUESTION_DURATION_MS)
        );
        const dmg = Math.round(15 + speedRatio * 10);

        soundEngine.playCorrect();
        soundEngine.playAttack(playerHero.id);
        triggerSkillCallout('player', playerHero);

        try {
          arenaRef.current?.playAttack?.('player', playerHero.id);
        } catch {
          // Ignore arena error
        }

        scheduleTimeout(() => {
          try {
            arenaRef.current?.playHit?.('bot');
          } catch {
            // Ignore arena error
          }
          soundEngine.playHit();

          const nextHp = Math.max(0, botHpRef.current - dmg);
          botHpRef.current = nextHp;
          setBotHp(nextHp);
          spawnDamagePopup('bot', dmg);

          if (nextHp <= 0) {
            scheduleTimeout(() => triggerKO(true), 300);
          } else {
            scheduleTimeout(() => {
              if (phaseRef.current === 'playing') {
                loadNextQuestionRef.current?.();
              }
            }, 560);
          }
        }, 140);
      } else {
        setAnswerFeedback('wrong');
        soundEngine.playWrong();
        applyBotAttack('wrong');
      }
    },
    [
      applyBotAttack,
      clearQuestionTimers,
      playerHero,
      scheduleTimeout,
      spawnDamagePopup,
      triggerKO,
      triggerSkillCallout,
    ]
  );

  // Rematch handler
  const handleRematch = useCallback(() => {
    clearAllTimers();
    playerHpRef.current = MAX_HP;
    botHpRef.current = MAX_HP;
    questionIndexRef.current = 0;
    lastWordIdRef.current = null;
    questionResolvedRef.current = false;

    setPlayerHp(MAX_HP);
    setBotHp(MAX_HP);
    setElapsedSec(0);
    setCorrectCount(0);
    setQuestion(null);
    setSelectedOptionId(null);
    setAnswerFeedback(null);
    setBotStoleBanner(false);
    setSkillCallout(null);
    setDamagePopups([]);

    try {
      arenaRef.current?.resetCharacters?.();
    } catch {
      // Ignore arena error
    }

    startCountdownSequence();
  }, [clearAllTimers, startCountdownSequence]);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  }, []);

  const handleExit = useCallback(() => {
    clearAllTimers();
    onExitToLobby?.();
  }, [clearAllTimers, onExitToLobby]);

  // Earned points calculation for result card
  const earnedPoints = useMemo(() => {
    if (isVictory) {
      return 50 + correctCount * 15 + Math.round(playerHp * 0.5);
    }
    return 15 + correctCount * 8;
  }, [isVictory, correctCount, playerHp]);

  // Timer bar color shifts smoothly as time runs low
  const timerBarColor =
    questionProgress > 50
      ? 'bg-emerald-400'
      : questionProgress > 25
        ? 'bg-amber-400'
        : 'bg-rose-500';

  const playerHpPct = Math.max(0, Math.min(100, (playerHp / MAX_HP) * 100));
  const botHpPct = Math.max(0, Math.min(100, (botHp / MAX_HP) * 100));

  return (
    <div className="fixed inset-0 w-screen h-screen overflow-hidden select-none bg-[#07111a] text-white">
      {/* Local keyframes for battle overlays */}
      <style>{`
        @keyframes battleDamageFloat {
          0% { opacity: 0; transform: translate(-50%, 8px) scale(0.75); }
          20% { opacity: 1; transform: translate(-50%, -10px) scale(1.12); }
          100% { opacity: 0; transform: translate(-50%, -64px) scale(0.95); }
        }
        @keyframes battleCountPop {
          0% { opacity: 0; transform: scale(1.7); }
          35% { opacity: 1; transform: scale(0.96); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes battleKoSlam {
          0% { opacity: 0; transform: scale(2.4) rotate(-6deg); }
          40% { opacity: 1; transform: scale(0.94) rotate(2deg); }
          65% { transform: scale(1.04) rotate(-1deg); }
          100% { opacity: 1; transform: scale(1) rotate(0deg); }
        }
        @keyframes battleSkillCalloutLeft {
          0% { opacity: 0; transform: translateX(-28px) scale(0.72) skewX(-8deg); }
          16% { opacity: 1; transform: translateX(6px) scale(1.06) skewX(-8deg); }
          28% { opacity: 1; transform: translateX(0) scale(1) skewX(-8deg); }
          82% { opacity: 1; transform: translateX(0) scale(1) skewX(-8deg); }
          100% { opacity: 0; transform: translateX(-14px) scale(0.94) skewX(-8deg); }
        }
        @keyframes battleSkillCalloutRight {
          0% { opacity: 0; transform: translateX(28px) scale(0.72) skewX(-8deg); }
          16% { opacity: 1; transform: translateX(-6px) scale(1.06) skewX(-8deg); }
          28% { opacity: 1; transform: translateX(0) scale(1) skewX(-8deg); }
          82% { opacity: 1; transform: translateX(0) scale(1) skewX(-8deg); }
          100% { opacity: 0; transform: translateX(14px) scale(0.94) skewX(-8deg); }
        }
      `}</style>

      {/* Fullscreen 3D Battle Arena Canvas */}
      <div
        ref={containerRef}
        className="absolute inset-0 w-full h-full z-0"
      />

      {/* Subtle top & bottom vignette for HUD legibility */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-36 z-10"
        style={{
          background:
            'linear-gradient(180deg, rgba(6, 15, 24, 0.72) 0%, rgba(6, 15, 24, 0) 100%)',
        }}
      />

      {/* ==================== TOP HUD ==================== */}
      <header className="absolute top-0 inset-x-0 z-20 px-4 pt-3 sm:px-6 sm:pt-4 pointer-events-none">
        <div className="max-w-6xl mx-auto flex items-start justify-between gap-3 sm:gap-5">
          {/* Left: Player HP Panel */}
          <div className="flex-1 max-w-[340px] pointer-events-auto">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md text-xs font-hanzi font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  {playerHero.hanziTitle}
                </span>
                <span className="font-bold text-sm sm:text-base text-white truncate drop-shadow">
                  {playerName || 'Bạn'} · {playerHero.name}
                </span>
              </div>
              <span className="text-xs sm:text-sm font-bold tabular-nums text-emerald-300 ml-2 shrink-0 drop-shadow">
                {playerHp}/{MAX_HP}
              </span>
            </div>
            <div className="h-3.5 sm:h-4 w-full rounded-full bg-slate-900/80 border border-white/15 overflow-hidden shadow-lg p-0.5">
              <div
                className={`h-full rounded-full transition-all duration-300 ease-out ${
                  playerHpPct > 50
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-300'
                    : playerHpPct > 25
                      ? 'bg-gradient-to-r from-amber-500 to-yellow-300'
                      : 'bg-gradient-to-r from-rose-600 to-red-400'
                }`}
                style={{ width: `${playerHpPct}%` }}
              />
            </div>
          </div>

          {/* Center: Match Elapsed Timer Pill */}
          <div className="shrink-0 flex flex-col items-center pointer-events-auto">
            <div
              className="flex items-center gap-2 px-4 py-1.5 rounded-full border border-cyan-300/25 shadow-lg backdrop-blur-md"
              style={{ background: 'rgba(15, 42, 54, 0.85)' }}
            >
              <Clock className="w-4 h-4 text-cyan-300" />
              <span className="font-mono font-bold text-sm sm:text-base tracking-wider tabular-nums text-white">
                {formatTime(elapsedSec)}
              </span>
            </div>
            {scope?.label && (
              <span className="mt-1 text-[11px] font-medium text-cyan-200/80 tracking-wide drop-shadow">
                {scope.label}
              </span>
            )}
          </div>

          {/* Right: Bot HP Panel + Utility Buttons */}
          <div className="flex-1 max-w-[380px] flex items-start justify-end gap-2.5 sm:gap-3 pointer-events-auto">
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs sm:text-sm font-bold tabular-nums text-rose-300 mr-2 shrink-0 drop-shadow">
                  {botHp}/{MAX_HP}
                </span>
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-bold text-sm sm:text-base text-white truncate drop-shadow">
                    {botHero.name} (Bot)
                  </span>
                  <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md text-xs font-hanzi font-semibold bg-rose-500/20 text-rose-300 border border-rose-400/30">
                    {botHero.hanziTitle}
                  </span>
                </div>
              </div>
              <div className="h-3.5 sm:h-4 w-full rounded-full bg-slate-900/80 border border-white/15 overflow-hidden shadow-lg p-0.5">
                <div
                  className="h-full ml-auto rounded-full bg-gradient-to-l from-rose-500 to-orange-400 transition-all duration-300 ease-out"
                  style={{ width: `${botHpPct}%` }}
                />
              </div>
            </div>

            {/* Sound & Exit buttons */}
            <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
              <button
                type="button"
                onClick={handleToggleMute}
                title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
                aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
                className="w-9 h-9 rounded-xl flex items-center justify-center border border-white/15 bg-slate-900/75 hover:bg-slate-800/90 text-cyan-200 hover:text-white transition-colors backdrop-blur-md shadow"
              >
                {muted ? <VolumeX className="w-4 h-4 text-rose-300" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={handleExit}
                title="Về sảnh"
                aria-label="Về sảnh"
                className="w-9 h-9 rounded-xl flex items-center justify-center border border-white/15 bg-slate-900/75 hover:bg-rose-600/80 text-slate-200 hover:text-white transition-colors backdrop-blur-md shadow"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ==================== CARTOON SKILL CALLOUT BANNER ==================== */}
      {skillCallout && (
        <div
          className="pointer-events-none absolute top-24 sm:top-28 inset-x-0 z-20 px-4 sm:px-6"
        >
          <div className="max-w-6xl w-full mx-auto flex">
            <div
              key={skillCallout.id}
              className={`relative max-w-[85vw] sm:max-w-md px-4 sm:px-5 py-2 sm:py-2.5 rounded-2xl border-[3px] border-slate-950 ${
                skillCallout.side === 'player' ? 'mr-auto' : 'ml-auto'
              }`}
              style={{
                background: `linear-gradient(135deg, ${skillCallout.from} 0%, ${skillCallout.to} 100%)`,
                boxShadow:
                  '0 6px 0 #090d16, 0 12px 24px rgba(0, 0, 0, 0.5), inset 0 2px 0 rgba(255, 255, 255, 0.45)',
                animation: `${
                  skillCallout.side === 'player'
                    ? 'battleSkillCalloutLeft'
                    : 'battleSkillCalloutRight'
                } ${SKILL_CALLOUT_DURATION_MS}ms cubic-bezier(0.22, 1, 0.36, 1) forwards`,
              }}
            >
              <div className="flex items-center gap-2 sm:gap-2.5 skew-x-[8deg]">
                <span className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-slate-950/90 border-2 border-white/85 shrink-0 shadow">
                  <Zap className="w-4 h-4 text-yellow-300 fill-yellow-300" />
                </span>
                <div className="min-w-0 leading-tight">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-widest text-slate-950 bg-white/90 px-1.5 py-0.5 rounded-md border border-slate-950/80">
                      {skillCallout.side === 'player' ? 'Tuyệt kỹ' : 'Bot ra chiêu'}
                    </span>
                  </div>
                  <p
                    className="mt-0.5 font-black text-sm sm:text-lg text-white tracking-tight truncate"
                    style={{
                      textShadow:
                        '0 2px 0 #090d16, 1px 1px 0 #090d16, -1px -1px 0 #090d16, 1px -1px 0 #090d16, -1px 1px 0 #090d16',
                    }}
                  >
                    {skillCallout.attackerName} · {skillCallout.skillName}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== FLOATING DAMAGE POPUPS ==================== */}
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {damagePopups.map((popup) => (
          <div
            key={popup.id}
            style={{
              left: popup.side === 'player' ? '26%' : '74%',
              top: '34%',
              animation: 'battleDamageFloat 0.92s cubic-bezier(0.22, 1, 0.36, 1) forwards',
            }}
            className="absolute font-extrabold text-2xl sm:text-3xl tracking-tight drop-shadow-[0_3px_10px_rgba(0,0,0,0.85)]"
          >
            <span
              className={
                popup.side === 'bot'
                  ? 'text-amber-300'
                  : 'text-rose-400'
              }
            >
              -{popup.amount} HP
            </span>
          </div>
        ))}
      </div>

      {/* ==================== PHASE 1: MATCHING OVERLAY ==================== */}
      {phase === 'matching' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm">
          <div
            className="px-8 py-7 rounded-2xl border border-cyan-300/25 shadow-2xl text-center max-w-md w-[90%]"
            style={{ background: 'rgba(15, 42, 54, 0.94)' }}
          >
            <div className="w-12 h-12 mx-auto mb-4 rounded-full border-4 border-cyan-400/30 border-t-cyan-300 animate-spin" />
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Đang tìm đối thủ...
            </h2>
            <p className="mt-2 text-sm text-cyan-200/80">
              {playerHero.name} <span className="text-amber-300 font-bold mx-1.5">VS</span>{' '}
              {botHero.name} (Bot)
            </p>
          </div>
        </div>
      )}

      {/* ==================== PHASE 2: COUNTDOWN OVERLAY ==================== */}
      {phase === 'countdown' && (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
          <div
            key={countdownText}
            style={{ animation: 'battleCountPop 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards' }}
            className={`font-black tracking-tight drop-shadow-[0_8px_28px_rgba(0,0,0,0.8)] ${
              countdownText === 'CHIẾN!'
                ? 'text-6xl sm:text-8xl text-amber-300'
                : 'text-8xl sm:text-9xl text-white'
            }`}
          >
            {countdownText}
          </div>
        </div>
      )}

      {/* ==================== PHASE 3: QUESTION BOX ==================== */}
      {phase === 'playing' && question && (
        <div className="absolute bottom-4 sm:bottom-6 inset-x-0 z-20 px-4 flex flex-col items-center pointer-events-none">
          {/* Subtle Bot-stole badge */}
          {botStoleBanner && (
            <div className="mb-2.5 px-3.5 py-1 rounded-full bg-rose-500/90 border border-rose-300/40 text-white text-xs sm:text-sm font-semibold shadow-lg flex items-center gap-1.5 animate-bounce">
              <Zap className="w-3.5 h-3.5" />
              <span>Bot đã trả lời trước!</span>
            </div>
          )}

          <div
            className="pointer-events-auto relative w-full max-w-2xl rounded-[16px] border border-cyan-300/25 shadow-[0_18px_48px_rgba(0,0,0,0.55)] backdrop-blur-md overflow-hidden"
            style={{ background: 'rgba(15, 42, 54, 0.92)' }}
          >
            {/* 10-second horizontal draining timer bar along the top edge */}
            <div className="w-full h-1.5 bg-slate-950/70 overflow-hidden">
              <div
                className={`h-full ${timerBarColor} transition-colors duration-200`}
                style={{ width: `${questionProgress}%` }}
              />
            </div>

            <div className="p-4 sm:p-5">
              {/* Question prompt */}
              <div className="text-center mb-4">
                <span className="inline-block text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-cyan-300/85 mb-1">
                  {question.mode === 'hanzi-to-meaning'
                    ? lang === 'en'
                      ? 'Choose the correct English meaning'
                      : 'Chọn nghĩa tiếng Việt đúng'
                    : lang === 'en'
                      ? 'Choose the correct Hanzi & Pinyin'
                      : 'Chọn chữ Hán & Pinyin đúng'}
                </span>

                {question.mode === 'hanzi-to-meaning' ? (
                  <div className="flex items-center justify-center gap-3">
                    <div className="flex flex-col items-center justify-center">
                      <div className="font-hanzi text-3xl sm:text-4xl font-bold text-white leading-tight tracking-wide">
                        {question.target.hanzi}
                      </div>
                      <div className="text-sm sm:text-base font-medium text-cyan-200 mt-0.5">
                        {question.target.pinyin}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakChinese(question.target.hanzi)}
                      title="Nghe phát âm tiếng Trung (zh-CN)"
                      aria-label="Nghe phát âm tiếng Trung"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-cyan-300/35 bg-cyan-400/15 text-cyan-200 transition hover:bg-cyan-400/30 hover:text-white active:scale-95"
                    >
                      <Volume2 className="h-5 w-5" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-3 py-1">
                    <div className="text-xl sm:text-2xl font-bold text-white leading-snug">
                      {question.target.meaning}
                    </div>
                    <button
                      type="button"
                      onClick={() => speakChinese(question.target.hanzi)}
                      title="Gợi ý phát âm tiếng Trung (zh-CN)"
                      aria-label="Nghe phát âm gợi ý"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-cyan-300/35 bg-cyan-400/15 text-cyan-200 transition hover:bg-cyan-400/30 hover:text-white active:scale-95"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* 2x2 Grid of 4 Answer Buttons */}
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                {question.options.map((option, idx) => {
                  const isTarget = option.id === question.target.id;
                  const isSelected = option.id === selectedOptionId;
                  const locked = answerFeedback !== null;

                  let btnStyle =
                    'bg-white/10 hover:bg-white/20 border-white/15 text-white';

                  if (locked) {
                    if (isSelected && isTarget) {
                      btnStyle =
                        'bg-[#10B981] border-emerald-300 text-white shadow-[0_0_18px_rgba(16,185,129,0.55)]';
                    } else if (isSelected && !isTarget) {
                      btnStyle =
                        'bg-rose-600 border-rose-300 text-white shadow-[0_0_16px_rgba(225,29,72,0.5)]';
                    } else if (isTarget) {
                      btnStyle =
                        'bg-emerald-500/35 border-emerald-400/70 text-emerald-100';
                    } else {
                      btnStyle =
                        'bg-white/5 border-white/10 text-white/45';
                    }
                  }

                  const letter = ['A', 'B', 'C', 'D'][idx];

                  return (
                    <button
                      key={option.id}
                      type="button"
                      disabled={locked}
                      onClick={() => handleSelectOption(option)}
                      className={`group relative flex items-center gap-2.5 sm:gap-3 px-3.5 py-3 sm:px-4 sm:py-3.5 rounded-xl border text-left transition-all duration-150 ${btnStyle} ${
                        !locked ? 'active:scale-[0.98] cursor-pointer' : 'cursor-default'
                      }`}
                    >
                      <span className="shrink-0 w-6 h-6 rounded-lg bg-black/25 border border-white/15 flex items-center justify-center text-xs font-bold text-cyan-200">
                        {letter}
                      </span>

                      {question.mode === 'hanzi-to-meaning' ? (
                        <span className="font-semibold text-sm sm:text-base leading-snug line-clamp-2">
                          {option.meaning}
                        </span>
                      ) : (
                        <div className="min-w-0">
                          <div className="font-hanzi text-lg sm:text-xl font-bold leading-tight truncate">
                            {option.hanzi}
                          </div>
                          <div className="text-xs text-cyan-100/85 truncate">
                            {option.pinyin}
                          </div>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== PHASE 4: K.O. OVERLAY ==================== */}
      {phase === 'ko' && (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-black/35">
          <div
            style={{ animation: 'battleKoSlam 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards' }}
            className="text-center"
          >
            <div className="font-black text-8xl sm:text-9xl tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-amber-200 via-amber-400 to-rose-600 drop-shadow-[0_10px_32px_rgba(225,29,72,0.75)]">
              K.O.
            </div>
            <div className="mt-2 text-lg sm:text-xl font-bold uppercase tracking-[0.25em] text-white drop-shadow">
              {isVictory ? 'Đối thủ đã gục ngã!' : 'Bạn đã bị hạ gục!'}
            </div>
          </div>
        </div>
      )}

      {/* ==================== PHASE 5: RESULT CARD ==================== */}
      {phase === 'result' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/70 backdrop-blur-md p-4">
          <div
            className="w-full max-w-md rounded-2xl border border-cyan-300/25 shadow-[0_24px_64px_rgba(0,0,0,0.65)] p-6 sm:p-7 text-center"
            style={{ background: 'rgba(13, 35, 50, 0.96)' }}
          >
            <div
              className={`w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center border ${
                isVictory
                  ? 'bg-amber-400/15 border-amber-300/40 text-amber-300'
                  : 'bg-rose-500/15 border-rose-400/40 text-rose-300'
              }`}
            >
              {isVictory ? <Trophy className="w-8 h-8" /> : <Skull className="w-8 h-8" />}
            </div>

            <h2
              className={`text-3xl font-extrabold tracking-tight ${
                isVictory ? 'text-amber-300' : 'text-rose-400'
              }`}
            >
              {isVictory ? 'Chiến thắng!' : 'Thất bại'}
            </h2>
            <p className="mt-1 text-sm text-cyan-100/75">
              {isVictory
                ? `${playerHero.name} đã đánh bại ${botHero.name} (Bot)`
                : `${botHero.name} (Bot) đã giành ưu thế trận này`}
            </p>

            {/* Match Stats */}
            <div className="mt-6 grid grid-cols-3 gap-2.5">
              <div className="rounded-xl bg-slate-950/55 border border-white/10 p-3">
                <CheckCircle2 className="w-4 h-4 mx-auto text-emerald-400 mb-1" />
                <div className="text-lg font-bold tabular-nums text-white">
                  {correctCount}
                </div>
                <div className="text-[11px] text-cyan-200/70">Số câu đúng</div>
              </div>

              <div className="rounded-xl bg-slate-950/55 border border-white/10 p-3">
                <Clock className="w-4 h-4 mx-auto text-cyan-300 mb-1" />
                <div className="text-lg font-bold tabular-nums text-white">
                  {formatTime(elapsedSec)}
                </div>
                <div className="text-[11px] text-cyan-200/70">Tổng thời gian</div>
              </div>

              <div className="rounded-xl bg-slate-950/55 border border-white/10 p-3">
                <Sparkles className="w-4 h-4 mx-auto text-amber-300 mb-1" />
                <div className="text-lg font-bold tabular-nums text-amber-300">
                  +{earnedPoints}
                </div>
                <div className="text-[11px] text-cyan-200/70">Điểm nhận được</div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={handleRematch}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-sm bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-colors shadow-lg cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Chơi lại</span>
              </button>
              <button
                type="button"
                onClick={handleExit}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-sm bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-colors cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Về sảnh</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

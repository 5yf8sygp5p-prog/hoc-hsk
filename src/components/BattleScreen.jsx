import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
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
  Star,
  Zap,
} from 'lucide-react';
import BattleArena from '../scene/BattleArena';
import soundEngine from '../audio/soundEngine';
import rawHsk1Words from '../data/hsk1.json';
import { speakChinese } from '../utils/speech';
import { tr } from '../data/i18n';
import { submitCorrectAnswer, submitDone, subscribeRoom } from '../utils/firestoreService';

const MAX_HP = 100;
const MAX_FURY = 100;
const QUESTION_DURATION_MS = 10000;
const FAST_CRIT_MS = 3500;
const MATCHING_DURATION_MS = 1200;
const KO_DURATION_MS = 1550;
const SKILL_CALLOUT_DURATION_MS = 1100;
const HP_TRAIL_DELAY_MS = 260;

const SKILL_CALLOUT_THEMES = {
  swordsman: {
    heroLabel: 'Blossom',
    skillVi: 'Hơi Thở Băng Giá!',
    skillEn: 'Ice Breath Beam!',
    from: '#F45BA0',
    to: '#38BDF8',
  },
  archer: {
    heroLabel: 'Bubbles',
    skillVi: 'Sóng Âm Siêu Thanh!',
    skillEn: 'Supersonic Boom!',
    from: '#0EA5E9',
    to: '#60A5FA',
  },
  mage: {
    heroLabel: 'Bliss',
    skillVi: 'Lôi Điện Tím!',
    skillEn: 'Violet Thunderstrike!',
    from: '#9333EA',
    to: '#C084FC',
  },
  monk: {
    heroLabel: 'Buttercup',
    skillVi: 'Cú Đấm Siêu Lực!',
    skillEn: 'Mega Emerald Smash!',
    from: '#16A34A',
    to: '#4ADE80',
  },
};

const DEFAULT_PLAYER_HERO = {
  id: 'swordsman',
  name: 'Blossom',
  hanziTitle: '花花',
};

const DEFAULT_BOT_HERO = {
  id: 'mage',
  name: 'Bliss',
  hanziTitle: '碧丝',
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

function buildQuestion(primaryPool, fallbackPool, questionIndex, lastWordId, forcedTarget = null) {
  const source = primaryPool.length > 0 ? primaryPool : fallbackPool;
  let candidates = source;
  if (source.length > 1 && lastWordId != null) {
    const filtered = source.filter((w) => w.id !== lastWordId);
    if (filtered.length > 0) candidates = filtered;
  }

  const target = forcedTarget || candidates[Math.floor(Math.random() * candidates.length)];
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
  savedWordIds = [],
  onToggleWordBookmark,
  onRecordMistake,
  onExitToLobby,
  pvp = null,
  onMatchEnd,
}) {
  const playerHero = playerHeroProp || DEFAULT_PLAYER_HERO;
  const botHero = botHeroProp || DEFAULT_BOT_HERO;

  const localizedAllWords = useMemo(() => {
    if (lang === 'en') {
      return rawHsk1Words.map((w) => ({
        ...w,
        meaning: w.meaning_en || w.meaning,
        example_meaning: w.example_meaning_en || w.example_meaning,
      }));
    }
    return rawHsk1Words;
  }, [lang]);

  const wordPool = useMemo(() => {
    if (Array.isArray(scopeWords) && scopeWords.length > 0) {
      return scopeWords;
    }
    return localizedAllWords;
  }, [scopeWords, localizedAllWords]);

  const savedSet = useMemo(() => new Set(savedWordIds), [savedWordIds]);

  // 1v1 online mode (null for Bot battles)
  const pvpRole = pvp?.role || null;
  const pvpOppRole = pvpRole === 'host' ? 'guest' : 'host';
  const pvpWords = useMemo(() => {
    if (!pvp?.room?.questionIds) return [];
    const byId = new Map(localizedAllWords.map((w) => [w.id, w]));
    return pvp.room.questionIds.map((id) => byId.get(id)).filter(Boolean);
  }, [pvp, localizedAllWords]);
  const botLabel = pvp ? `${pvp.oppName || 'Player'} · ${botHero.name}` : `${botHero.name} (Bot)`;

  // Core battle state
  const [phase, setPhase] = useState('matching'); // 'matching' | 'countdown' | 'playing' | 'ko' | 'result'
  const [countdownText, setCountdownText] = useState('3');
  const [playerHp, setPlayerHp] = useState(MAX_HP);
  const [botHp, setBotHp] = useState(MAX_HP);
  const [playerTrailHp, setPlayerTrailHp] = useState(MAX_HP);
  const [botTrailHp, setBotTrailHp] = useState(MAX_HP);
  const [playerFury, setPlayerFury] = useState(0);
  const [botFury, setBotFury] = useState(0);
  const [playerHudShake, setPlayerHudShake] = useState(0);
  const [botHudShake, setBotHudShake] = useState(0);
  const [impactFlash, setImpactFlash] = useState(null); // { id, type: 'damage' | 'crit' | 'ultimate' }
  const [elapsedSec, setElapsedSec] = useState(0);
  const [muted, setMuted] = useState(() => soundEngine.isMuted());

  // Question state
  const [question, setQuestion] = useState(null);
  const [questionProgress, setQuestionProgress] = useState(100);
  const [selectedOptionId, setSelectedOptionId] = useState(null);
  const [answerFeedback, setAnswerFeedback] = useState(null);
  const [botStoleBanner, setBotStoleBanner] = useState(false);

  // Stats & visuals
  const [correctCount, setCorrectCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [isVictory, setIsVictory] = useState(false);
  const [damagePopups, setDamagePopups] = useState([]);
  const [skillCallout, setSkillCallout] = useState(null);
  const [pvpWaiting, setPvpWaiting] = useState(false);
  const matchEndSentRef = useRef(false);
  const lastOppAttacksRef = useRef(pvp?.room?.attacks?.[pvpOppRole] ?? 0);
  const onMatchEndRef = useRef(onMatchEnd);

  // Refs for synchronous access inside timers/callbacks
  const containerRef = useRef(null);
  const arenaRef = useRef(null);
  const phaseRef = useRef(phase);
  const playerHpRef = useRef(MAX_HP);
  const botHpRef = useRef(MAX_HP);
  const comboRef = useRef(0);
  const botComboRef = useRef(0);
  const playerFuryRef = useRef(0);
  const botFuryRef = useRef(0);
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
  const impactFlashTimeoutRef = useRef(null);
  const playerTrailTimeoutRef = useRef(null);
  const botTrailTimeoutRef = useRef(null);
  const rafRef = useRef(null);
  const popupIdRef = useRef(0);
  const skillCalloutIdRef = useRef(0);
  const flashIdRef = useRef(0);

  const fightText = tr(lang, 'CHIẾN!', 'FIGHT!');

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
    if (impactFlashTimeoutRef.current != null) {
      window.clearTimeout(impactFlashTimeoutRef.current);
      impactFlashTimeoutRef.current = null;
    }
    if (playerTrailTimeoutRef.current != null) {
      window.clearTimeout(playerTrailTimeoutRef.current);
      playerTrailTimeoutRef.current = null;
    }
    if (botTrailTimeoutRef.current != null) {
      window.clearTimeout(botTrailTimeoutRef.current);
      botTrailTimeoutRef.current = null;
    }
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current.clear();
  }, [clearQuestionTimers]);

  const syncPlayerHpWithTrail = useCallback((nextHp) => {
    const prevHp = playerHpRef.current;
    playerHpRef.current = nextHp;
    setPlayerHp(nextHp);
    if (nextHp < prevHp) {
      setPlayerHudShake((n) => n + 1);
      if (playerTrailTimeoutRef.current != null) {
        window.clearTimeout(playerTrailTimeoutRef.current);
      }
      playerTrailTimeoutRef.current = window.setTimeout(() => {
        playerTrailTimeoutRef.current = null;
        setPlayerTrailHp(playerHpRef.current);
      }, HP_TRAIL_DELAY_MS);
    } else {
      setPlayerTrailHp(nextHp);
    }
  }, []);

  const syncBotHpWithTrail = useCallback((nextHp) => {
    const prevHp = botHpRef.current;
    botHpRef.current = nextHp;
    setBotHp(nextHp);
    if (nextHp < prevHp) {
      setBotHudShake((n) => n + 1);
      if (botTrailTimeoutRef.current != null) {
        window.clearTimeout(botTrailTimeoutRef.current);
      }
      botTrailTimeoutRef.current = window.setTimeout(() => {
        botTrailTimeoutRef.current = null;
        setBotTrailHp(botHpRef.current);
      }, HP_TRAIL_DELAY_MS);
    } else {
      setBotTrailHp(nextHp);
    }
  }, []);

  const triggerImpactFlash = useCallback((type) => {
    if (impactFlashTimeoutRef.current != null) {
      window.clearTimeout(impactFlashTimeoutRef.current);
      impactFlashTimeoutRef.current = null;
    }
    const id = ++flashIdRef.current;
    setImpactFlash({ id, type });
    impactFlashTimeoutRef.current = window.setTimeout(() => {
      impactFlashTimeoutRef.current = null;
      setImpactFlash((prev) => (prev && prev.id === id ? null : prev));
    }, type === 'ultimate' ? 480 : 380);
  }, []);

  const triggerSkillCallout = useCallback(
    (side, hero, { isUltimate = false, isCrit = false, comboCount = 0 } = {}) => {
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
        hanziTitle: hero?.hanziTitle || '',
        skillName: lang === 'en' ? theme.skillEn : theme.skillVi,
        from: theme.from,
        to: theme.to,
        isUltimate,
        isCrit,
        comboCount,
      });

      skillCalloutTimeoutRef.current = window.setTimeout(() => {
        skillCalloutTimeoutRef.current = null;
        setSkillCallout((prev) => (prev && prev.id === id ? null : prev));
      }, SKILL_CALLOUT_DURATION_MS);
    },
    [lang]
  );

  const spawnDamagePopup = useCallback(
    (side, amount, { isCrit = false, isUltimate = false } = {}) => {
      const id = ++popupIdRef.current;
      const jitterX = Math.round((Math.random() - 0.5) * 34);
      const jitterY = Math.round((Math.random() - 0.5) * 18);
      setDamagePopups((prev) => [
        ...prev,
        { id, side, amount, isCrit, isUltimate, jitterX, jitterY },
      ]);
      scheduleTimeout(() => {
        setDamagePopups((prev) => prev.filter((item) => item.id !== id));
      }, isUltimate ? 1150 : 980);
    },
    [scheduleTimeout]
  );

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
      const winnerSide = playerWon ? 'player' : 'bot';
      try {
        arenaRef.current?.playKO?.(loserSide);
        arenaRef.current?.playVictory?.(winnerSide);
        arenaRef.current?.setComboAura?.('player', false);
      } catch {
        // Ignore arena animation error
      }
      if (playerWon) {
        try {
          confetti({ particleCount: 70, spread: 75, origin: { y: 0.55 } });
        } catch {
          // ignore
        }
      }
      soundEngine.playKO(playerWon);

      scheduleTimeout(() => {
        phaseRef.current = 'result';
        setPhase('result');
      }, KO_DURATION_MS);
    },
    [clearAllTimers, scheduleTimeout]
  );

  const loadNextQuestionRef = useRef(null);

  const applyBotAttack = useCallback(
    (reason) => {
      const nextBotCombo = botComboRef.current + 1;
      botComboRef.current = nextBotCombo;
      const nextBotFury = Math.min(MAX_FURY, botFuryRef.current + 35);
      const isUltimate = nextBotCombo >= 3 || nextBotFury >= MAX_FURY;
      botFuryRef.current = nextBotFury;
      setBotFury(nextBotFury);

      const baseDmg = 15 + Math.floor(Math.random() * 6);
      const isCrit = isUltimate || baseDmg >= 20;
      const dmg = isUltimate ? baseDmg + 4 : baseDmg;

      triggerSkillCallout('bot', botHero, {
        isUltimate,
        isCrit,
        comboCount: nextBotCombo,
      });

      try {
        arenaRef.current?.playAttack?.('bot', botHero.id, {
          combo: nextBotCombo,
          isCrit,
          damage: dmg,
        });
      } catch {
        // Ignore arena error
      }

      if (isUltimate) {
        soundEngine.playUltimate?.();
        scheduleTimeout(() => {
          botFuryRef.current = 0;
          setBotFury(0);
        }, 550);
      }

      if (reason === 'bot-stole') {
        soundEngine.playAttack?.(botHero.id, isCrit);
        setBotStoleBanner(true);
      } else if (!isUltimate) {
        soundEngine.playAttack?.(botHero.id, isCrit);
      }

      scheduleTimeout(() => {
        try {
          arenaRef.current?.playHit?.('player', { isCrit, damage: dmg });
        } catch {
          // Ignore arena error
        }
        soundEngine.playHit?.(isCrit);

        const nextHp = Math.max(0, playerHpRef.current - dmg);
        syncPlayerHpWithTrail(nextHp);
        triggerImpactFlash('damage');
        spawnDamagePopup('player', dmg, { isCrit, isUltimate });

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
    [
      botHero,
      scheduleTimeout,
      spawnDamagePopup,
      syncPlayerHpWithTrail,
      triggerImpactFlash,
      triggerKO,
      triggerSkillCallout,
    ]
  );

  // Wrong answer / timeout: Bot mode → bot counter-attacks; PvP → just move on
  const handleMiss = useCallback(
    (reason) => {
      comboRef.current = 0;
      setCombo(0);
      const decayedFury = Math.max(0, playerFuryRef.current - 20);
      playerFuryRef.current = decayedFury;
      setPlayerFury(decayedFury);
      arenaRef.current?.setComboAura?.('player', false);

      if (!pvp) {
        applyBotAttack(reason);
        return;
      }
      scheduleTimeout(() => {
        if (phaseRef.current === 'playing') loadNextQuestionRef.current?.();
      }, 900);
    },
    [pvp, applyBotAttack, scheduleTimeout]
  );

  const loadNextQuestion = useCallback(() => {
    if (phaseRef.current !== 'playing') return;

    clearQuestionTimers();
    questionResolvedRef.current = false;
    remainingMsRef.current = QUESTION_DURATION_MS;

    if (pvp && questionIndexRef.current >= pvpWords.length) {
      setPvpWaiting(true);
      setQuestion(null);
      submitDone(pvp.code, pvpRole).catch(() => {});
      return;
    }

    const idx = questionIndexRef.current++;
    const nextQ = buildQuestion(
      pvp ? localizedAllWords : wordPool,
      localizedAllWords,
      idx,
      lastWordIdRef.current,
      pvp ? pvpWords[idx] : null
    );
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
        handleMiss('timeout');
        return;
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };
    rafRef.current = window.requestAnimationFrame(tick);

    // Schedule Bot AI response (3500-6000ms, ~70% accuracy)
    if (pvp) return;
    const botDelay = 3500 + Math.random() * 2500;
    botTimeoutRef.current = window.setTimeout(() => {
      botTimeoutRef.current = null;
      if (phaseRef.current !== 'playing' || questionResolvedRef.current) return;

      const botIsCorrect = Math.random() < 0.7;
      if (!botIsCorrect) return;

      questionResolvedRef.current = true;
      clearQuestionTimers();
      comboRef.current = 0;
      setCombo(0);
      arenaRef.current?.setComboAura?.('player', false);
      setAnswerFeedback('bot-stole');
      applyBotAttack('bot-stole');
    }, botDelay);
  }, [
    applyBotAttack,
    handleMiss,
    clearQuestionTimers,
    wordPool,
    localizedAllWords,
    pvp,
    pvpWords,
    pvpRole,
  ]);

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
      setCountdownText(fightText);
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
  }, [clearAllTimers, scheduleTimeout, fightText]);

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

        const nextCombo = comboRef.current + 1;
        comboRef.current = nextCombo;
        botComboRef.current = 0;
        setCombo(nextCombo);
        arenaRef.current?.setComboAura?.('player', nextCombo >= 3);

        const answerElapsedMs = QUESTION_DURATION_MS - remainingMsRef.current;
        const isFastAnswer = answerElapsedMs <= FAST_CRIT_MS;
        const furyGain = isFastAnswer ? 40 : 34;
        const nextFury = Math.min(MAX_FURY, playerFuryRef.current + furyGain);
        const isUltimate = nextCombo >= 3 || nextFury >= MAX_FURY;
        const isCrit = isFastAnswer || isUltimate;

        playerFuryRef.current = nextFury;
        setPlayerFury(nextFury);

        const speedRatio = Math.max(
          0,
          Math.min(1, remainingMsRef.current / QUESTION_DURATION_MS)
        );
        const baseDmg = Math.round(15 + speedRatio * 10);
        const dmg = isUltimate ? baseDmg + 5 : isCrit ? baseDmg + 3 : baseDmg;

        soundEngine.playCorrect?.();
        if (isUltimate) {
          soundEngine.playUltimate?.();
          scheduleTimeout(() => {
            playerFuryRef.current = 0;
            setPlayerFury(0);
          }, 550);
        }
        soundEngine.playAttack?.(playerHero.id, isCrit);
        triggerSkillCallout('player', playerHero, {
          isUltimate,
          isCrit,
          comboCount: nextCombo,
        });

        try {
          arenaRef.current?.playAttack?.('player', playerHero.id, {
            combo: nextCombo,
            isCrit,
            damage: dmg,
          });
        } catch {
          // Ignore arena error
        }

        if (pvp) {
          // Online: the server-side counters drive HP; we only animate locally
          submitCorrectAnswer(pvp.code, pvpRole, dmg).catch(() => {});
          scheduleTimeout(() => {
            try {
              arenaRef.current?.playHit?.('bot', { isCrit, damage: dmg });
            } catch {
              // Ignore arena error
            }
            soundEngine.playHit?.(isCrit);
            if (isUltimate) {
              triggerImpactFlash('ultimate');
            } else if (isCrit) {
              triggerImpactFlash('crit');
            }
            setBotHudShake((n) => n + 1);
            spawnDamagePopup('bot', dmg, { isCrit, isUltimate });
          }, 140);
          scheduleTimeout(() => {
            if (phaseRef.current === 'playing') loadNextQuestionRef.current?.();
          }, 800);
          return;
        }

        scheduleTimeout(() => {
          try {
            arenaRef.current?.playHit?.('bot', { isCrit, damage: dmg });
          } catch {
            // Ignore arena error
          }
          soundEngine.playHit?.(isCrit);
          if (isUltimate) {
            triggerImpactFlash('ultimate');
          } else if (isCrit) {
            triggerImpactFlash('crit');
          }

          const nextHp = Math.max(0, botHpRef.current - dmg);
          syncBotHpWithTrail(nextHp);
          spawnDamagePopup('bot', dmg, { isCrit, isUltimate });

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
        if (currentQ?.target?.id != null) onRecordMistake?.(currentQ.target.id);
        soundEngine.playWrong?.();
        handleMiss('wrong');
      }
    },
    [
      handleMiss,
      pvp,
      pvpRole,
      clearQuestionTimers,
      playerHero,
      scheduleTimeout,
      spawnDamagePopup,
      syncBotHpWithTrail,
      triggerImpactFlash,
      triggerKO,
      triggerSkillCallout,
      onRecordMistake,
    ]
  );

  useEffect(() => {
    onMatchEndRef.current = onMatchEnd;
  }, [onMatchEnd]);

  // Report the result once per match (Elo / leaderboard)
  useEffect(() => {
    if (phase === 'ko' && !matchEndSentRef.current) {
      matchEndSentRef.current = true;
      onMatchEndRef.current?.({ won: isVictory, correctCount, isPvp: Boolean(pvp) });
    }
  }, [phase, isVictory, correctCount, pvp]);

  // PvP: keep HP / attacks / result in sync with the Firestore room
  useEffect(() => {
    if (!pvp) return undefined;
    return subscribeRoom(pvp.code, (room) => {
      if (!room) return;
      const myHp = room.hp[pvpRole];
      const oppHp = room.hp[pvpOppRole];
      const oppAttacks = room.attacks[pvpOppRole];
      const dmgTaken = Math.max(0, playerHpRef.current - myHp);

      if (oppAttacks > lastOppAttacksRef.current) {
        lastOppAttacksRef.current = oppAttacks;
        if (phaseRef.current === 'playing' || phaseRef.current === 'ko') {
          const nextBotFury = Math.min(MAX_FURY, botFuryRef.current + 35);
          const oppIsUltimate = nextBotFury >= MAX_FURY || dmgTaken >= 26;
          const oppIsCrit = oppIsUltimate || dmgTaken >= 22;
          botFuryRef.current = nextBotFury;
          setBotFury(nextBotFury);

          triggerSkillCallout('bot', botHero, {
            isUltimate: oppIsUltimate,
            isCrit: oppIsCrit,
            comboCount: oppAttacks,
          });
          try {
            arenaRef.current?.playAttack?.('bot', botHero.id, {
              combo: oppAttacks,
              isCrit: oppIsCrit,
              damage: dmgTaken || 18,
            });
          } catch {
            // Ignore arena error
          }
          if (oppIsUltimate) {
            soundEngine.playUltimate?.();
            scheduleTimeout(() => {
              botFuryRef.current = 0;
              setBotFury(0);
            }, 550);
          }
          soundEngine.playAttack?.(botHero.id, oppIsCrit);
          scheduleTimeout(() => {
            try {
              arenaRef.current?.playHit?.('player', {
                isCrit: oppIsCrit,
                damage: dmgTaken || 18,
              });
            } catch {
              // Ignore arena error
            }
            soundEngine.playHit?.(oppIsCrit);
            triggerImpactFlash('damage');
            if (dmgTaken > 0) {
              spawnDamagePopup('player', dmgTaken, {
                isCrit: oppIsCrit,
                isUltimate: oppIsUltimate,
              });
            }
          }, 150);
        }
      }

      syncPlayerHpWithTrail(myHp);
      syncBotHpWithTrail(oppHp);

      if (
        room.status === 'finished' &&
        phaseRef.current !== 'ko' &&
        phaseRef.current !== 'result'
      ) {
        setPvpWaiting(false);
        triggerKO(room.winner === pvpRole);
      }
    });
  }, [
    pvp,
    pvpRole,
    pvpOppRole,
    botHero,
    scheduleTimeout,
    triggerKO,
    triggerSkillCallout,
    triggerImpactFlash,
    spawnDamagePopup,
    syncPlayerHpWithTrail,
    syncBotHpWithTrail,
  ]);

  // Rematch handler
  const handleRematch = useCallback(() => {
    clearAllTimers();
    playerHpRef.current = MAX_HP;
    botHpRef.current = MAX_HP;
    comboRef.current = 0;
    botComboRef.current = 0;
    playerFuryRef.current = 0;
    botFuryRef.current = 0;
    questionIndexRef.current = 0;
    lastWordIdRef.current = null;
    questionResolvedRef.current = false;
    matchEndSentRef.current = false;
    setPvpWaiting(false);

    setPlayerHp(MAX_HP);
    setBotHp(MAX_HP);
    setPlayerTrailHp(MAX_HP);
    setBotTrailHp(MAX_HP);
    setPlayerFury(0);
    setBotFury(0);
    setPlayerHudShake(0);
    setBotHudShake(0);
    setImpactFlash(null);
    setElapsedSec(0);
    setCorrectCount(0);
    setCombo(0);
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

  const earnedPoints = useMemo(() => {
    if (isVictory) {
      return 50 + correctCount * 15 + Math.round(playerHp * 0.5);
    }
    return 15 + correctCount * 8;
  }, [isVictory, correctCount, playerHp]);

  const timerBarColor =
    questionProgress > 50
      ? 'bg-emerald-400'
      : questionProgress > 25
        ? 'bg-amber-400'
        : 'bg-rose-500';

  const playerHpPct = Math.max(0, Math.min(100, (playerHp / MAX_HP) * 100));
  const botHpPct = Math.max(0, Math.min(100, (botHp / MAX_HP) * 100));
  const playerTrailHpPct = Math.max(
    playerHpPct,
    Math.min(100, (playerTrailHp / MAX_HP) * 100)
  );
  const botTrailHpPct = Math.max(botHpPct, Math.min(100, (botTrailHp / MAX_HP) * 100));
  const playerFuryPct = Math.max(0, Math.min(100, (playerFury / MAX_FURY) * 100));
  const botFuryPct = Math.max(0, Math.min(100, (botFury / MAX_FURY) * 100));
  const isQuestionStarred = question?.target ? savedSet.has(question.target.id) : false;

  return (
    <div className="fixed inset-0 h-screen w-screen select-none overflow-hidden bg-[#07111a] text-white">
      <style>{`
        @keyframes battleDamageFloat {
          0% { opacity: 0; transform: translate(-50%, 10px) scale(0.65); }
          18% { opacity: 1; transform: translate(-50%, -14px) scale(1.18); }
          36% { opacity: 1; transform: translate(-50%, -22px) scale(1.0); }
          100% { opacity: 0; transform: translate(-50%, -70px) scale(0.92); }
        }
        @keyframes battleCritFloat {
          0% { opacity: 0; transform: translate(-50%, 14px) scale(0.5) rotate(-6deg); }
          16% { opacity: 1; transform: translate(-50%, -18px) scale(1.36) rotate(3deg); }
          32% { opacity: 1; transform: translate(-50%, -26px) scale(1.06) rotate(-1deg); }
          72% { opacity: 1; transform: translate(-50%, -52px) scale(1.08) rotate(0deg); }
          100% { opacity: 0; transform: translate(-50%, -86px) scale(0.95) rotate(0deg); }
        }
        @keyframes battleHudShakeA {
          0%, 100% { transform: translate3d(0, 0, 0); }
          18% { transform: translate3d(-6px, 2px, 0); }
          36% { transform: translate3d(6px, -2px, 0); }
          54% { transform: translate3d(-4px, 1px, 0); }
          72% { transform: translate3d(4px, -1px, 0); }
          88% { transform: translate3d(-2px, 0, 0); }
        }
        @keyframes battleHudShakeB {
          0%, 100% { transform: translate3d(0, 0, 0); }
          18% { transform: translate3d(6px, -2px, 0); }
          36% { transform: translate3d(-6px, 2px, 0); }
          54% { transform: translate3d(4px, -1px, 0); }
          72% { transform: translate3d(-4px, 1px, 0); }
          88% { transform: translate3d(2px, 0, 0); }
        }
        @keyframes battleImpactFlash {
          0% { opacity: 0; }
          16% { opacity: 1; }
          100% { opacity: 0; }
        }
        @keyframes battleUltimateCutIn {
          0% { opacity: 0; transform: translateX(-18%) scaleY(0.7); }
          14% { opacity: 1; transform: translateX(1.5%) scaleY(1.04); }
          24% { opacity: 1; transform: translateX(0) scaleY(1); }
          82% { opacity: 1; transform: translateX(0) scaleY(1); }
          100% { opacity: 0; transform: translateX(14%) scaleY(0.85); }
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
      <div ref={containerRef} className="absolute inset-0 z-0 h-full w-full" />

      {/* Impact Screen Edge Flash / Vignette */}
      {impactFlash && (
        <div
          key={impactFlash.id}
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            background:
              impactFlash.type === 'damage'
                ? 'radial-gradient(ellipse at center, rgba(225,29,72,0) 48%, rgba(225,29,72,0.52) 100%)'
                : impactFlash.type === 'ultimate'
                  ? 'radial-gradient(ellipse at center, rgba(251,191,36,0) 44%, rgba(251,191,36,0.42) 82%, rgba(16,185,129,0.55) 100%)'
                  : 'radial-gradient(ellipse at center, rgba(16,185,129,0) 52%, rgba(250,204,21,0.38) 100%)',
            boxShadow:
              impactFlash.type === 'damage'
                ? 'inset 0 0 65px rgba(244, 63, 94, 0.7)'
                : impactFlash.type === 'ultimate'
                  ? 'inset 0 0 75px rgba(251, 191, 36, 0.72)'
                  : 'inset 0 0 55px rgba(52, 211, 153, 0.55)',
            animation: `battleImpactFlash ${impactFlash.type === 'ultimate' ? 460 : 360}ms ease-out forwards`,
          }}
        />
      )}

      {/* Subtle top vignette for HUD legibility */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-36"
        style={{
          background:
            'linear-gradient(180deg, rgba(6, 15, 24, 0.74) 0%, rgba(6, 15, 24, 0) 100%)',
        }}
      />

      {/* ==================== TOP HUD ==================== */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 px-3 pt-2.5 sm:px-6 sm:pt-3.5">
        <div className="mx-auto grid max-w-6xl grid-cols-2 items-start gap-2 sm:flex sm:justify-between sm:gap-5">
          {/* Left: Player HP + Fury Panel */}
          <div
            className="pointer-events-auto min-w-0 max-w-[340px] flex-1"
            style={
              playerHudShake > 0
                ? {
                    animation: `${
                      playerHudShake % 2 === 0 ? 'battleHudShakeA' : 'battleHudShakeB'
                    } 340ms cubic-bezier(0.36, 0.07, 0.19, 0.97)`,
                  }
                : undefined
            }
          >
            <div className="mb-1 flex items-center justify-between">
              <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
                <span className="inline-flex items-center justify-center rounded-md border border-emerald-400/30 bg-emerald-500/20 px-1.5 py-0.5 font-hanzi text-[11px] font-semibold text-emerald-300 sm:px-2 sm:text-xs">
                  {playerHero.hanziTitle}
                </span>
                <span className="truncate text-xs font-bold text-white drop-shadow sm:text-base">
                  {playerName || tr(lang, 'Bạn', 'You')} · {playerHero.name}
                </span>
              </div>
              <span className="ml-1.5 shrink-0 text-xs font-bold tabular-nums text-emerald-300 drop-shadow sm:text-sm">
                {playerHp}/{MAX_HP}
              </span>
            </div>

            {/* HP Bar with Delayed White/Amber Damage Trail */}
            <div className="h-3.5 w-full overflow-hidden rounded-full border border-white/25 bg-slate-900/85 p-0.5 shadow-lg sm:h-4">
              <div className="relative h-full w-full overflow-hidden rounded-full">
                {/* Delayed damage trail */}
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-amber-200 via-white to-amber-100 transition-all duration-700 ease-out"
                  style={{ width: `${playerTrailHpPct}%` }}
                />
                {/* Active HP fill */}
                <div
                  className={`relative h-full overflow-hidden rounded-full transition-all duration-200 ease-out ${
                    playerHpPct > 50
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-300'
                      : playerHpPct > 25
                        ? 'bg-gradient-to-r from-amber-500 to-yellow-300'
                        : 'bg-gradient-to-r from-rose-600 to-red-400'
                  }`}
                  style={{ width: `${playerHpPct}%` }}
                >
                  <div className="absolute inset-x-0 top-0 h-1/2 rounded-full bg-white/30" />
                </div>
              </div>
            </div>

            {/* Compact Fury / Ultimate Gauge + Inline Combo Pill */}
            <div className="mt-1 flex items-center gap-2">
              <div className="flex min-w-0 flex-1 items-center gap-1.5">
                <span className="shrink-0 text-[9px] font-black uppercase tracking-wider text-amber-300/90 drop-shadow sm:text-[10px]">
                  {playerFuryPct >= 100
                    ? tr(lang, 'TUYỆT KỸ!', 'MAX!')
                    : tr(lang, 'NỘI LỰC', 'FURY')}
                </span>
                <div className="relative h-1.5 flex-1 overflow-hidden rounded-full border border-amber-300/25 bg-slate-950/80 sm:h-2">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ease-out ${
                      playerFuryPct >= 100
                        ? 'animate-pulse bg-gradient-to-r from-amber-300 via-yellow-200 to-emerald-300 shadow-[0_0_10px_rgba(251,191,36,0.9)]'
                        : 'bg-gradient-to-r from-cyan-400 via-amber-400 to-orange-400'
                    }`}
                    style={{ width: `${playerFuryPct}%` }}
                  />
                </div>
              </div>
              {combo >= 2 && phase === 'playing' && (
                <div className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-300/70 bg-gradient-to-r from-amber-500 to-orange-500 px-2 py-0.5 text-[10px] font-black tracking-wide text-white shadow-md sm:text-[11px]">
                  <span>🔥 {combo}x</span>
                </div>
              )}
            </div>
          </div>

          {/* Center: Match Elapsed Timer Pill */}
          <div className="pointer-events-auto order-last col-span-2 flex shrink-0 flex-col items-center sm:order-none sm:col-span-1">
            <div
              className="flex items-center gap-2 rounded-full border border-cyan-300/25 px-3.5 py-1 shadow-lg backdrop-blur-md sm:px-4 sm:py-1.5"
              style={{ background: 'rgba(15, 42, 54, 0.85)' }}
            >
              <Clock className="h-3.5 w-3.5 text-cyan-300 sm:h-4 sm:w-4" />
              <span className="font-mono text-xs font-bold tracking-wider tabular-nums text-white sm:text-base">
                {formatTime(elapsedSec)}
              </span>
            </div>
            {scope?.label && (
              <span className="mt-0.5 text-[10px] font-medium tracking-wide text-cyan-200/80 drop-shadow sm:mt-1 sm:text-[11px]">
                {scope.label}
              </span>
            )}
          </div>

          {/* Right: Bot HP + Fury Panel + Utility Buttons */}
          <div className="pointer-events-auto flex min-w-0 max-w-[380px] flex-1 flex-col-reverse items-end justify-end gap-1 sm:flex-row sm:items-start sm:gap-3">
            <div
              className="w-full min-w-0 flex-1"
              style={
                botHudShake > 0
                  ? {
                      animation: `${
                        botHudShake % 2 === 0 ? 'battleHudShakeA' : 'battleHudShakeB'
                      } 340ms cubic-bezier(0.36, 0.07, 0.19, 0.97)`,
                    }
                  : undefined
              }
            >
              <div className="mb-1 flex items-center justify-between">
                <span className="mr-1.5 shrink-0 text-xs font-bold tabular-nums text-rose-300 drop-shadow sm:text-sm">
                  {botHp}/{MAX_HP}
                </span>
                <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
                  <span className="truncate text-xs font-bold text-white drop-shadow sm:text-base">
                    {botLabel}
                  </span>
                  <span className="inline-flex items-center justify-center rounded-md border border-rose-400/30 bg-rose-500/20 px-1.5 py-0.5 font-hanzi text-[11px] font-semibold text-rose-300 sm:px-2 sm:text-xs">
                    {botHero.hanziTitle}
                  </span>
                </div>
              </div>

              {/* Bot HP Bar with Delayed White/Amber Damage Trail (drains right-aligned) */}
              <div className="h-3.5 w-full overflow-hidden rounded-full border border-white/25 bg-slate-900/85 p-0.5 shadow-lg sm:h-4">
                <div className="relative h-full w-full overflow-hidden rounded-full">
                  {/* Delayed damage trail */}
                  <div
                    className="absolute inset-y-0 right-0 rounded-full bg-gradient-to-l from-amber-200 via-white to-amber-100 transition-all duration-700 ease-out"
                    style={{ width: `${botTrailHpPct}%` }}
                  />
                  {/* Active HP fill */}
                  <div
                    className="relative ml-auto h-full overflow-hidden rounded-full bg-gradient-to-l from-rose-500 to-orange-400 transition-all duration-200 ease-out"
                    style={{ width: `${botHpPct}%` }}
                  >
                    <div className="absolute inset-x-0 top-0 h-1/2 rounded-full bg-white/30" />
                  </div>
                </div>
              </div>

              {/* Bot Compact Fury Gauge */}
              <div className="mt-1 flex items-center gap-1.5">
                <div className="relative h-1.5 flex-1 overflow-hidden rounded-full border border-rose-300/25 bg-slate-950/80 sm:h-2">
                  <div
                    className={`ml-auto h-full rounded-full transition-all duration-300 ease-out ${
                      botFuryPct >= 100
                        ? 'animate-pulse bg-gradient-to-l from-amber-300 via-rose-400 to-fuchsia-400 shadow-[0_0_10px_rgba(244,63,94,0.9)]'
                        : 'bg-gradient-to-l from-rose-400 via-fuchsia-400 to-amber-400'
                    }`}
                    style={{ width: `${botFuryPct}%` }}
                  />
                </div>
                <span className="shrink-0 text-[9px] font-black uppercase tracking-wider text-rose-300/90 drop-shadow sm:text-[10px]">
                  {botFuryPct >= 100
                    ? tr(lang, 'TUYỆT KỸ!', 'MAX!')
                    : tr(lang, 'NỘI LỰC', 'FURY')}
                </span>
              </div>
            </div>

            {/* Sound & Exit buttons */}
            <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
              <button
                type="button"
                onClick={handleToggleMute}
                title={
                  muted
                    ? tr(lang, 'Bật âm thanh hiệu ứng', 'Unmute SFX')
                    : tr(lang, 'Tắt âm thanh hiệu ứng', 'Mute SFX')
                }
                aria-label={
                  muted
                    ? tr(lang, 'Bật âm thanh hiệu ứng', 'Unmute SFX')
                    : tr(lang, 'Tắt âm thanh hiệu ứng', 'Mute SFX')
                }
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-slate-900/75 text-cyan-200 shadow backdrop-blur-md transition-colors hover:bg-slate-800/90 hover:text-white"
              >
                {muted ? <VolumeX className="h-4 w-4 text-rose-300" /> : <Volume2 className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={handleExit}
                title={tr(lang, 'Về sảnh', 'Exit to Lobby')}
                aria-label={tr(lang, 'Về sảnh', 'Exit to Lobby')}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-slate-900/75 text-slate-200 shadow backdrop-blur-md transition-colors hover:bg-rose-600/80 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ==================== ANIME ULTIMATE CUT-IN & SKILL CALLOUT ==================== */}
      {skillCallout && skillCallout.isUltimate ? (
        <div className="pointer-events-none absolute inset-x-0 top-[92px] z-20 px-3 sm:top-[88px] sm:px-6">
          <div
            key={skillCallout.id}
            className="relative mx-auto max-w-4xl overflow-hidden rounded-xl border-y-2 border-amber-300/90 px-4 py-2 shadow-[0_10px_36px_rgba(0,0,0,0.65)] sm:px-6 sm:py-2.5"
            style={{
              background: `linear-gradient(95deg, rgba(9,13,22,0.92) 0%, ${skillCallout.from}ee 24%, ${skillCallout.to}ee 76%, rgba(9,13,22,0.92) 100%)`,
              animation: `battleUltimateCutIn ${SKILL_CALLOUT_DURATION_MS}ms cubic-bezier(0.22, 1, 0.36, 1) forwards`,
            }}
          >
            {/* Diagonal anime speed lines */}
            <div
              className="pointer-events-none absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(-25deg, rgba(255,255,255,0.45) 0 2px, transparent 2px 14px)',
              }}
            />
            <div className="relative flex items-center justify-center gap-2.5 text-center sm:gap-3.5">
              {skillCallout.hanziTitle && (
                <span className="hidden rounded-lg border border-white/50 bg-slate-950/75 px-2 py-0.5 font-hanzi text-sm font-bold text-amber-200 shadow sm:inline-flex">
                  {skillCallout.hanziTitle}
                </span>
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <span
                    className="truncate text-sm font-black uppercase tracking-wider text-white sm:text-xl"
                    style={{
                      textShadow:
                        '0 2px 0 #090d16, 1px 1px 0 #090d16, -1px -1px 0 #090d16, 0 0 18px rgba(251,191,36,0.75)',
                    }}
                  >
                    🔥 {tr(lang, 'TUYỆT KỸ', 'ULTIMATE')} · {skillCallout.skillName.toUpperCase()}
                  </span>
                </div>
                <div className="mt-0.5 flex items-center justify-center gap-2 text-[10px] font-extrabold uppercase tracking-widest text-amber-100/95 sm:text-xs">
                  <span>{skillCallout.attackerName}</span>
                  {skillCallout.comboCount >= 2 && (
                    <span className="rounded bg-slate-950/75 px-1.5 py-0.5 text-amber-300">
                      {skillCallout.comboCount}x COMBO
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        skillCallout && (
          <div className="pointer-events-none absolute inset-x-0 top-[96px] z-20 px-3 sm:top-[92px] sm:px-6">
            <div className="mx-auto flex w-full max-w-6xl">
              <div
                key={skillCallout.id}
                className={`relative max-w-[82vw] rounded-2xl border-[3px] border-slate-950 px-3.5 py-1.5 sm:max-w-md sm:px-4 sm:py-2 ${
                  skillCallout.side === 'player' ? 'mr-auto' : 'ml-auto'
                }`}
                style={{
                  background: `linear-gradient(135deg, ${skillCallout.from} 0%, ${skillCallout.to} 100%)`,
                  boxShadow:
                    '0 5px 0 #090d16, 0 10px 22px rgba(0, 0, 0, 0.5), inset 0 2px 0 rgba(255, 255, 255, 0.45)',
                  animation: `${
                    skillCallout.side === 'player'
                      ? 'battleSkillCalloutLeft'
                      : 'battleSkillCalloutRight'
                  } ${SKILL_CALLOUT_DURATION_MS}ms cubic-bezier(0.22, 1, 0.36, 1) forwards`,
                }}
              >
                <div className="flex skew-x-[8deg] items-center gap-2">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 border-white/85 bg-slate-950/90 shadow sm:h-7 sm:w-7">
                    <Zap className="h-3.5 w-3.5 fill-yellow-300 text-yellow-300" />
                  </span>
                  <div className="min-w-0 leading-tight">
                    <div className="flex items-center gap-1.5">
                      <span className="rounded border border-slate-950/80 bg-white/90 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-widest text-slate-950 sm:text-[10px]">
                        {skillCallout.side === 'player'
                          ? tr(lang, 'Chiêu thức', 'Signature Skill')
                          : tr(lang, 'Bot ra chiêu', 'Bot Skill')}
                      </span>
                      {skillCallout.isCrit && (
                        <span className="rounded bg-amber-300 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-slate-950 shadow-sm sm:text-[10px]">
                          ⚡ CRIT!
                        </span>
                      )}
                    </div>
                    <p
                      className="mt-0.5 truncate text-xs font-black tracking-tight text-white sm:text-base"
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
        )
      )}

      {/* ==================== FLOATING DAMAGE & CRIT CALLOUTS ==================== */}
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {damagePopups.map((popup) => (
          <div
            key={popup.id}
            style={{
              left: `calc(${popup.side === 'player' ? '26%' : '74%'} + ${popup.jitterX || 0}px)`,
              top: `calc(34% + ${popup.jitterY || 0}px)`,
              animation:
                popup.isCrit || popup.isUltimate
                  ? 'battleCritFloat 1.08s cubic-bezier(0.22, 1, 0.36, 1) forwards'
                  : 'battleDamageFloat 0.92s cubic-bezier(0.22, 1, 0.36, 1) forwards',
            }}
            className="absolute flex flex-col items-center whitespace-nowrap text-center"
          >
            {popup.isUltimate && (
              <span className="mb-0.5 rounded-full border border-amber-200/90 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest text-white shadow-[0_0_16px_rgba(251,191,36,0.85)] sm:text-xs">
                🔥 {tr(lang, 'TUYỆT KỸ!', 'ULTIMATE!')}
              </span>
            )}
            <span
              className={
                popup.isCrit || popup.isUltimate
                  ? `font-black tracking-tight ${
                      popup.side === 'bot'
                        ? 'bg-gradient-to-b from-yellow-100 via-amber-300 to-orange-500 bg-clip-text text-3xl text-transparent drop-shadow-[0_4px_14px_rgba(251,191,36,0.9)] sm:text-4xl'
                        : 'bg-gradient-to-b from-rose-200 via-rose-400 to-red-600 bg-clip-text text-3xl text-transparent drop-shadow-[0_4px_14px_rgba(225,29,72,0.9)] sm:text-4xl'
                    }`
                  : `text-2xl font-extrabold tracking-tight drop-shadow-[0_3px_10px_rgba(0,0,0,0.85)] sm:text-3xl ${
                      popup.side === 'bot' ? 'text-amber-300' : 'text-rose-400'
                    }`
              }
            >
              -{popup.amount}
              {popup.isCrit || popup.isUltimate ? ' CRIT!' : ''}
            </span>
          </div>
        ))}
      </div>

      {/* ==================== PHASE 1: MATCHING OVERLAY ==================== */}
      {phase === 'matching' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm">
          <div
            className="w-[90%] max-w-md rounded-2xl border border-cyan-300/25 px-8 py-7 text-center shadow-2xl"
            style={{ background: 'rgba(15, 42, 54, 0.94)' }}
          >
            <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-cyan-400/30 border-t-cyan-300" />
            <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              {tr(lang, 'Đang tìm đối thủ...', 'Finding opponent...')}
            </h2>
            <p className="mt-2 text-sm text-cyan-200/80">
              {playerHero.name} <span className="mx-1.5 font-bold text-amber-300">VS</span>{' '}
              {botLabel}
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
              countdownText === fightText
                ? 'text-6xl text-amber-300 sm:text-8xl'
                : 'text-8xl text-white sm:text-9xl'
            }`}
          >
            {countdownText}
          </div>
        </div>
      )}

      {/* ==================== PHASE 3: QUESTION BOX ==================== */}
      {phase === 'playing' && question && (
        <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex flex-col items-center px-4 sm:bottom-6">
          {botStoleBanner && (
            <div className="mb-2.5 flex animate-bounce items-center gap-1.5 rounded-full border border-rose-300/40 bg-rose-500/90 px-3.5 py-1 text-xs font-semibold text-white shadow-lg sm:text-sm">
              <Zap className="h-3.5 w-3.5" />
              <span>{tr(lang, 'Bot đã trả lời trước!', 'Bot answered first!')}</span>
            </div>
          )}

          <div
            className="pointer-events-auto relative w-full max-w-2xl overflow-hidden rounded-[16px] border border-cyan-300/25 shadow-[0_18px_48px_rgba(0,0,0,0.55)] backdrop-blur-md"
            style={{ background: 'rgba(15, 42, 54, 0.92)' }}
          >
            {/* 10-second horizontal draining timer bar along the top edge */}
            <div className="h-1.5 w-full overflow-hidden bg-slate-950/70">
              <div
                className={`h-full ${timerBarColor} transition-colors duration-200`}
                style={{ width: `${questionProgress}%` }}
              />
            </div>

            <div className="p-3 sm:p-5 [@media(max-height:520px)]:p-2">
              {/* Question prompt */}
              <div className="mb-2 text-center sm:mb-4 [@media(max-height:520px)]:mb-1">
                <span className="mb-1 inline-block text-[11px] font-semibold uppercase tracking-wider text-cyan-300/85 sm:text-xs">
                  {question.mode === 'hanzi-to-meaning'
                    ? tr(
                        lang,
                        'Chọn nghĩa tiếng Việt đúng',
                        'Choose the correct English meaning'
                      )
                    : tr(
                        lang,
                        'Chọn chữ Hán & Pinyin đúng',
                        'Choose the correct Hanzi & Pinyin'
                      )}
                </span>

                {question.mode === 'hanzi-to-meaning' ? (
                  <div className="flex items-center justify-center gap-2.5">
                    <div className="flex flex-col items-center justify-center">
                      <div className="font-hanzi text-3xl font-bold leading-tight tracking-wide text-white sm:text-4xl">
                        {question.target.hanzi}
                      </div>
                      <div className="mt-0.5 text-sm font-medium text-cyan-200 sm:text-base">
                        {question.target.pinyin}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakChinese(question.target.hanzi)}
                      title={tr(lang, 'Nghe phát âm tiếng Trung', 'Play Mandarin pronunciation')}
                      aria-label={tr(lang, 'Nghe phát âm tiếng Trung', 'Play Mandarin pronunciation')}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-cyan-300/35 bg-cyan-400/15 text-cyan-200 transition hover:bg-cyan-400/30 hover:text-white active:scale-95"
                    >
                      <Volume2 className="h-5 w-5" />
                    </button>
                    {onToggleWordBookmark && (
                      <button
                        type="button"
                        onClick={() => onToggleWordBookmark(question.target.id)}
                        title={
                          isQuestionStarred
                            ? tr(lang, 'Bỏ dấu ★', 'Remove ★')
                            : tr(lang, 'Đánh dấu ★ từ này', 'Star ★ this word')
                        }
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition active:scale-95 ${
                          isQuestionStarred
                            ? 'border-amber-300 bg-amber-400/20 text-amber-300'
                            : 'border-white/20 bg-white/10 text-white/70 hover:border-amber-300/60 hover:text-amber-300'
                        }`}
                      >
                        <Star
                          className={`h-4 w-4 ${isQuestionStarred ? 'fill-amber-300 text-amber-300' : ''}`}
                        />
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2.5 py-1">
                    <div className="text-xl font-bold leading-snug text-white sm:text-2xl">
                      {question.target.meaning}
                    </div>
                    <button
                      type="button"
                      onClick={() => speakChinese(question.target.hanzi)}
                      title={tr(lang, 'Gợi ý phát âm tiếng Trung', 'Play Mandarin audio hint')}
                      aria-label={tr(lang, 'Gợi ý phát âm tiếng Trung', 'Play Mandarin audio hint')}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-cyan-300/35 bg-cyan-400/15 text-cyan-200 transition hover:bg-cyan-400/30 hover:text-white active:scale-95"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                    {onToggleWordBookmark && (
                      <button
                        type="button"
                        onClick={() => onToggleWordBookmark(question.target.id)}
                        title={
                          isQuestionStarred
                            ? tr(lang, 'Bỏ dấu ★', 'Remove ★')
                            : tr(lang, 'Đánh dấu ★ từ này', 'Star ★ this word')
                        }
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition active:scale-95 ${
                          isQuestionStarred
                            ? 'border-amber-300 bg-amber-400/20 text-amber-300'
                            : 'border-white/20 bg-white/10 text-white/70 hover:border-amber-300/60 hover:text-amber-300'
                        }`}
                      >
                        <Star
                          className={`h-4 w-4 ${isQuestionStarred ? 'fill-amber-300 text-amber-300' : ''}`}
                        />
                      </button>
                    )}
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
                      className={`group relative flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-all duration-150 sm:gap-3 sm:px-4 sm:py-3.5 [@media(max-height:520px)]:py-1.5 ${btnStyle} ${
                        !locked ? 'cursor-pointer active:scale-[0.98]' : 'cursor-default'
                      }`}
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-black/25 text-xs font-bold text-cyan-200">
                        {letter}
                      </span>

                      {question.mode === 'hanzi-to-meaning' ? (
                        <span className="line-clamp-2 text-sm font-semibold leading-snug sm:text-base">
                          {option.meaning}
                        </span>
                      ) : (
                        <div className="min-w-0">
                          <div className="truncate font-hanzi text-lg font-bold leading-tight sm:text-xl">
                            {option.hanzi}
                          </div>
                          <div className="truncate text-xs text-cyan-100/85">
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

      {phase === 'playing' && pvpWaiting && (
        <div className="pointer-events-none absolute inset-x-0 bottom-6 z-20 flex justify-center px-4">
          <div
            className="flex items-center gap-2.5 rounded-2xl border border-cyan-300/25 px-5 py-3 text-sm font-semibold text-white shadow-xl backdrop-blur-md"
            style={{ background: 'rgba(15, 42, 54, 0.92)' }}
          >
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-cyan-300/30 border-t-cyan-300" />
            {tr(
              lang,
              'Đã xong hết câu hỏi! Đang chờ đối thủ...',
              'All questions done! Waiting for your opponent...'
            )}
          </div>
        </div>
      )}

      {/* ==================== PHASE 4: K.O. OVERLAY ==================== */}
      {phase === 'ko' && (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-black/30">
          <div
            style={{ animation: 'battleKoSlam 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards' }}
            className="text-center"
          >
            <div className="bg-gradient-to-b from-amber-200 via-amber-400 to-rose-600 bg-clip-text text-8xl font-black tracking-widest text-transparent drop-shadow-[0_10px_32px_rgba(225,29,72,0.75)] sm:text-9xl">
              K.O. ★
            </div>
            <div className="mt-2 text-lg font-bold uppercase tracking-[0.25em] text-white drop-shadow sm:text-xl">
              {isVictory
                ? tr(lang, 'Đối thủ đã gục ngã!', 'Opponent Knocked Out!')
                : tr(lang, 'Bạn đã bị hạ gục!', 'You Were Knocked Out!')}
            </div>
          </div>
        </div>
      )}

      {/* ==================== PHASE 5: RESULT CARD ==================== */}
      {phase === 'result' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-md">
          <div
            className="w-full max-w-md rounded-2xl border border-cyan-300/25 p-6 text-center shadow-[0_24px_64px_rgba(0,0,0,0.65)] sm:p-7"
            style={{ background: 'rgba(13, 35, 50, 0.96)' }}
          >
            <div
              className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border ${
                isVictory
                  ? 'border-amber-300/40 bg-amber-400/15 text-amber-300'
                  : 'border-rose-400/40 bg-rose-500/15 text-rose-300'
              }`}
            >
              {isVictory ? <Trophy className="h-8 w-8" /> : <Skull className="h-8 w-8" />}
            </div>

            <h2
              className={`text-3xl font-extrabold tracking-tight ${
                isVictory ? 'text-amber-300' : 'text-rose-400'
              }`}
            >
              {isVictory
                ? tr(lang, 'Chiến thắng!', 'Victory!')
                : tr(lang, 'Thất bại', 'Defeat')}
            </h2>
            <p className="mt-1 text-sm text-cyan-100/75">
              {isVictory
                ? tr(
                    lang,
                    `${playerHero.name} đã đánh bại ${botLabel}`,
                    `${playerHero.name} defeated ${botLabel}`
                  )
                : tr(
                    lang,
                    `${botLabel} đã giành ưu thế trận này`,
                    `${botLabel} won this match`
                  )}
            </p>

            {/* Match Stats */}
            <div className="mt-6 grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-white/10 bg-slate-950/55 p-3">
                <CheckCircle2 className="mx-auto mb-1 h-4 w-4 text-emerald-400" />
                <div className="text-lg font-bold tabular-nums text-white">{correctCount}</div>
                <div className="text-[11px] text-cyan-200/70">
                  {tr(lang, 'Số câu đúng', 'Correct')}
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-slate-950/55 p-3">
                <Clock className="mx-auto mb-1 h-4 w-4 text-cyan-300" />
                <div className="text-lg font-bold tabular-nums text-white">
                  {formatTime(elapsedSec)}
                </div>
                <div className="text-[11px] text-cyan-200/70">
                  {tr(lang, 'Tổng thời gian', 'Total Time')}
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-slate-950/55 p-3">
                <Sparkles className="mx-auto mb-1 h-4 w-4 text-amber-300" />
                <div className="text-lg font-bold tabular-nums text-amber-300">
                  +{earnedPoints}
                </div>
                <div className="text-[11px] text-cyan-200/70">
                  {tr(lang, 'Điểm nhận được', 'Points Earned')}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={handleRematch}
                className={
                  pvp
                    ? 'hidden'
                    : 'inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-slate-950 shadow-lg transition-colors hover:bg-emerald-400'
                }
              >
                <RotateCcw className="h-4 w-4" />
                <span>{tr(lang, 'Chơi lại', 'Play Again')}</span>
              </button>
              <button
                type="button"
                onClick={handleExit}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-white/20"
              >
                <Home className="h-4 w-4" />
                <span>{tr(lang, 'Về sảnh', 'Back to Lobby')}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useEffect, useMemo, useRef, useState } from 'react';
import hsk1Words from './data/hsk1.json';
import { getBattleScopes, getHeroClasses, tr } from './data/i18n';
import {
  loadProgress,
  saveProgress,
  toggleDayComplete,
} from './data/skinsAndProgress';
import {
  loadUser,
  saveUser,
  logoutUser,
  updateNickname,
  getProgressStorageKey,
} from './data/authStore';
import {
  loadBookmarks,
  toggleWordBookmark,
  toggleSentenceBookmark,
} from './data/bookmarksStore';
import {
  loadSrsMap,
  saveSrsMap,
  rateWordSrs,
  getSrsStats,
} from './data/srsStore';
import { getVoiceSettings, saveVoiceSettings } from './utils/speech';
import Sidebar from './components/Sidebar';
import RoadmapTab from './components/RoadmapTab';
import Explorer from './components/Explorer';
import MyListTab from './components/MyListTab';
import Lobby from './components/Lobby';
import BattleScreen from './components/BattleScreen';
import AuthModal from './components/AuthModal';
import SettingsModal from './components/SettingsModal';
import MusicPlayer from './components/MusicPlayer';
import PinyinChartTab from './components/PinyinChartTab';
import Footer from './components/Footer';
import { isFirestoreConfigured, recordMatchResult } from './utils/firestoreService';

const HERO_IDS = ['swordsman', 'archer', 'mage', 'monk'];

function pickBotHeroId(playerHeroId) {
  const others = HERO_IDS.filter((id) => id !== playerHeroId);
  return others[Math.floor(Math.random() * others.length)] || 'mage';
}

export default function App() {
  const [user, setUser] = useState(() => loadUser());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const [lang, setLang] = useState(() => {
    try {
      return window.localStorage.getItem('hsk1_ppg_lang') || 'vi';
    } catch {
      return 'vi';
    }
  });

  const [hskVersion, setHskVersion] = useState(() => {
    try {
      return window.localStorage.getItem('hsk1_version_v1') || '3.0';
    } catch {
      return '3.0';
    }
  });

  const [voiceSettings, setVoiceSettings] = useState(() => getVoiceSettings());

  const [screen, setScreen] = useState('lobby'); // 'lobby' | 'battle'
  const [activeTab, setActiveTab] = useState('battle'); // 'roadmap' | 'explore' | 'my-list' | 'battle'
  const [selectedScopeId, setSelectedScopeId] = useState('all');
  const [customBattleDay, setCustomBattleDay] = useState(null); // number | null
  const [customBattleWords, setCustomBattleWords] = useState(null); // array | null
  const [selectedHeroId, setSelectedHeroId] = useState('swordsman');
  const [botHeroId, setBotHeroId] = useState(() => pickBotHeroId('swordsman'));

  const [progress, setProgress] = useState(() => loadProgress(getProgressStorageKey(loadUser())));
  const [bookmarks, setBookmarks] = useState(() => loadBookmarks(loadUser()));
  const [srsMap, setSrsMap] = useState(() => loadSrsMap(loadUser()));
  const [explorerIntent, setExplorerIntent] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  const [pvp, setPvp] = useState(null); // { code, role, room, oppName, oppHeroId } | null

  const musicRef = useRef(null);

  const storageKey = useMemo(() => getProgressStorageKey(user), [user]);
  const localizedHeroes = useMemo(() => getHeroClasses(lang), [lang]);
  const localizedScopes = useMemo(
    () => getBattleScopes(lang, hskVersion),
    [lang, hskVersion]
  );

  useEffect(() => {
    document.title =
      lang === 'en' ? 'Learn HSK 1 — Power of Four' : 'Học HSK 1 — Power of Four';
    document.documentElement.lang = lang === 'en' ? 'en' : 'vi';
  }, [lang]);

  // Dynamically localize all 500 HSK 1 words and filter by HSK 2.0 (150) vs HSK 3.0 (500)
  const localizedAllWords = useMemo(() => {
    if (lang === 'en') {
      return hsk1Words.map((w) => ({
        ...w,
        meaning: w.meaning_en || w.meaning,
        example_meaning: w.example_meaning_en || w.example_meaning,
      }));
    }
    return hsk1Words;
  }, [lang]);

  const localizedWords = useMemo(() => {
    if (hskVersion === '2.0') {
      return localizedAllWords.filter((w) => w.version === '2.0' || w.lesson <= 15);
    }
    return localizedAllWords;
  }, [localizedAllWords, hskVersion]);

  const srsStats = useMemo(
    () => getSrsStats(localizedWords, srsMap),
    [localizedWords, srsMap]
  );

  const handleChangeHskVersion = (nextVer) => {
    setHskVersion(nextVer);
    setSelectedScopeId('all');
    try {
      window.localStorage.setItem('hsk1_version_v1', nextVer);
    } catch {
      // ignore
    }
  };

  const handleRateSrs = (wordId, rating) => {
    setSrsMap((prev) => {
      const next = rateWordSrs(prev, wordId, rating);
      saveSrsMap(next, user);
      return next;
    });
  };

  const handleStartSrsReview = (dueOnly = true) => {
    setActiveTab('explore');
    setExplorerIntent({ subMode: 'flashcard', dueOnly, nonce: Date.now() });
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    window.clearTimeout(window.__hsk1ToastTimer);
    window.__hsk1ToastTimer = window.setTimeout(() => setToastMessage(null), 3500);
  };

  const handleChangeLang = (nextLang) => {
    setLang(nextLang);
    try {
      window.localStorage.setItem('hsk1_ppg_lang', nextLang);
    } catch {
      // ignore
    }
    showToast(
      nextLang === 'en'
        ? '🇬🇧 Switched to English – Chinese mode'
        : '🇻🇳 Đã chuyển sang chế độ Việt – Trung'
    );
  };

  const handleChangeVoiceSettings = (partial) => {
    const saved = saveVoiceSettings({ ...voiceSettings, ...partial });
    setVoiceSettings(saved);
  };

  const persistProgress = (nextState, keyOverride = storageKey) => {
    const saved = saveProgress(nextState, keyOverride);
    setProgress(saved);
    return saved;
  };

  const handleLoginSuccess = (loggedInUser) => {
    saveUser(loggedInUser);
    setUser(loggedInUser);
    const userKey = getProgressStorageKey(loggedInUser);
    const existingAccountProgress = loadProgress(userKey);
    const hasAccountData =
      existingAccountProgress.checkInDays > 0 ||
      existingAccountProgress.completedDays.length > 0 ||
      existingAccountProgress.stars > 0;
    const merged = hasAccountData ? existingAccountProgress : saveProgress(progress, userKey);
    setProgress(merged);
    setBookmarks(loadBookmarks(loggedInUser));
    setSrsMap(loadSrsMap(loggedInUser));
    setIsAuthModalOpen(false);
    showToast(
      tr(
        lang,
        `👋 Xin chào ${loggedInUser.nickname}! Đã đồng bộ tiến độ vào tài khoản.`,
        `👋 Welcome ${loggedInUser.nickname}! Your HSK 1 progress is synced.`
      )
    );
  };

  const handleUpdateNickname = (newNickname) => {
    if (!user) return;
    const updated = updateNickname(user, newNickname);
    setUser(updated);
    showToast(
      tr(
        lang,
        `✅ Đã đổi tên hiển thị thành "${updated.nickname}"!`,
        `✅ Display nickname updated to "${updated.nickname}"!`
      )
    );
  };

  const handleLogout = () => {
    logoutUser();
    setUser(null);
    setProgress(loadProgress(getProgressStorageKey(null)));
    setBookmarks(loadBookmarks(null));
    setSrsMap(loadSrsMap(null));
    showToast(
      tr(
        lang,
        'Đã đăng xuất. Bạn vẫn có thể học ở chế độ Khách.',
        'Signed out. You can continue studying in Guest mode.'
      )
    );
  };

  const handleImportProgress = (importedProgress) => {
    persistProgress(importedProgress);
    showToast(
      tr(
        lang,
        '📂 Đã khôi phục tiến độ học HSK 1 thành công!',
        '📂 HSK 1 study progress restored successfully!'
      )
    );
  };

  const handleToggleDayComplete = (dayNum) => {
    const next = toggleDayComplete(progress, dayNum);
    persistProgress(next);
  };

  const handleToggleWordBookmark = (wordId) => {
    const next = toggleWordBookmark(bookmarks, wordId, user);
    setBookmarks(next);
  };

  const handleToggleSentenceBookmark = (sentence) => {
    const next = toggleSentenceBookmark(bookmarks, sentence, user);
    setBookmarks(next);
  };

  const selectedScope = useMemo(() => {
    if (pvp) {
      return {
        id: 'pvp',
        label: `PvP · ${pvp.code}`,
        subtitle: '1v1',
        minLesson: 1,
        maxLesson: 15,
      };
    }
    if (customBattleWords) {
      return {
        id: 'saved-words',
        label: tr(
          lang,
          `★ Mục của tôi (${customBattleWords.length} từ)`,
          `★ My Stars (${customBattleWords.length} words)`
        ),
        subtitle: tr(lang, 'Ôn tập từ vựng đã đánh dấu ★', 'Review your starred ★ words'),
        minLesson: 1,
        maxLesson: 15,
      };
    }
    if (customBattleDay != null) {
      return {
        id: `day-${customBattleDay}`,
        label: tr(
          lang,
          `Ngày ${customBattleDay} (Bài ${customBattleDay})`,
          `Day ${customBattleDay} (Lesson ${customBattleDay})`
        ),
        subtitle: tr(
          lang,
          `Ôn tập 10 từ Bài ${customBattleDay}`,
          `Review 10 words from Lesson ${customBattleDay}`
        ),
        minLesson: customBattleDay,
        maxLesson: customBattleDay,
      };
    }
    return localizedScopes.find((s) => s.id === selectedScopeId) || localizedScopes[0];
  }, [selectedScopeId, customBattleDay, customBattleWords, localizedScopes, lang, pvp]);

  const selectedHero = useMemo(
    () => localizedHeroes.find((h) => h.id === selectedHeroId) || localizedHeroes[0],
    [localizedHeroes, selectedHeroId]
  );

  const botHero = useMemo(
    () => localizedHeroes.find((h) => h.id === botHeroId) || localizedHeroes[2],
    [localizedHeroes, botHeroId]
  );

  const scopeWords = useMemo(() => {
    if (customBattleWords && customBattleWords.length > 0) {
      const idSet = new Set(customBattleWords.map((w) => w.id));
      const matched = localizedWords.filter((w) => idSet.has(w.id));
      return matched.length > 0 ? matched : customBattleWords;
    }
    return localizedWords.filter(
      (w) => w.lesson >= selectedScope.minLesson && w.lesson <= selectedScope.maxLesson
    );
  }, [localizedWords, selectedScope, customBattleWords]);

  const handleStartBattle = () => {
    setPvp(null);
    setCustomBattleDay(null);
    setCustomBattleWords(null);
    setBotHeroId(pickBotHeroId(selectedHero.id));
    musicRef.current?.startBattleMusic?.();
    setScreen('battle');
  };

  const handlePracticeDayInBattle = (dayNum) => {
    setPvp(null);
    setCustomBattleWords(null);
    setCustomBattleDay(dayNum);
    setBotHeroId(pickBotHeroId(selectedHero.id));
    musicRef.current?.startBattleMusic?.();
    setScreen('battle');
  };

  const handleBattleSavedWords = (savedList) => {
    if (!savedList || savedList.length < 4) return;
    setPvp(null);
    setCustomBattleDay(null);
    setCustomBattleWords(savedList);
    setBotHeroId(pickBotHeroId(selectedHero.id));
    musicRef.current?.startBattleMusic?.();
    setScreen('battle');
  };

  const handleStartPvp = ({ code, role, room }) => {
    const oppRole = role === 'host' ? 'guest' : 'host';
    const oppHeroId = role === 'host' ? room.guestHero : room.hostHero;
    const oppName = role === 'host' ? room.guestName : room.hostName;
    setCustomBattleDay(null);
    setCustomBattleWords(null);
    setBotHeroId(HERO_IDS.includes(oppHeroId) ? oppHeroId : pickBotHeroId(selectedHeroId));
    setPvp({ code, role, room, oppRole, oppName: oppName || 'Player' });
    musicRef.current?.startBattleMusic?.();
    setScreen('battle');
  };

  const handleMatchEnd = ({ won, isPvp }) => {
    if (!user || !isFirestoreConfigured()) return;
    recordMatchResult({
      nickname: user.nickname,
      heroId: selectedHeroId,
      won,
      isPvp,
    })
      .then((res) => {
        if (res?.delta != null) {
          showToast(
            tr(
              lang,
              `🏆 ELO ${res.delta >= 0 ? '+' : ''}${res.delta} → ${res.elo}`,
              `🏆 ELO ${res.delta >= 0 ? '+' : ''}${res.delta} → ${res.elo}`
            )
          );
        }
      })
      .catch(() => {});
  };

  const handleExitBattle = () => {
    musicRef.current?.stopBattleMusic?.();
    setCustomBattleDay(null);
    setCustomBattleWords(null);
    setPvp(null);
    setScreen('lobby');
  };

  const savedTotalCount =
    (bookmarks.wordIds?.length || 0) + (bookmarks.sentences?.length || 0);

  return (
    <>
      {screen === 'battle' ? (
        <BattleScreen
          key={pvp ? `pvp-${pvp.code}` : 'bot'}
          pvp={pvp}
          onMatchEnd={handleMatchEnd}
          playerHero={selectedHero}
          botHero={botHero}
          playerSkin="classic"
          botSkin="classic"
          arenaBg="starry"
          playerName={user?.nickname || null}
          lang={lang}
          scope={selectedScope}
          scopeWords={scopeWords}
          savedWordIds={bookmarks.wordIds}
          onToggleWordBookmark={handleToggleWordBookmark}
          onExitToLobby={handleExitBattle}
        />
      ) : (
        <div className="min-h-screen bg-[#F5F7FA] text-[#1E293B]">
          <Sidebar
            activeTab={activeTab}
            onTabChange={setActiveTab}
            totalWords={localizedWords.length}
            totalDays={hskVersion === '2.0' ? 15 : 30}
            completedDaysCount={progress.completedDays.length}
            savedCount={savedTotalCount}
            lang={lang}
            user={user}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            onLogout={handleLogout}
          />

          {toastMessage && (
            <div className="fixed right-4 top-16 z-50 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-[#1E293B] shadow-lg md:right-6 md:top-5">
              {toastMessage}
            </div>
          )}

          <main className="min-h-screen pb-20 pt-14 md:pb-0 md:pl-[220px] md:pt-0">
            <div className="mx-auto max-w-[1280px] px-3 py-4 sm:px-6 md:py-6 lg:px-8">
              {activeTab === 'roadmap' && (
                <RoadmapTab
                  words={localizedWords}
                  lang={lang}
                  hskVersion={hskVersion}
                  progress={progress}
                  bookmarks={bookmarks}
                  onToggleWordBookmark={handleToggleWordBookmark}
                  onToggleDayComplete={handleToggleDayComplete}
                  onPracticeDayInBattle={handlePracticeDayInBattle}
                />
              )}

              {activeTab === 'explore' && (
                <Explorer
                  words={localizedWords}
                  lang={lang}
                  hskVersion={hskVersion}
                  onChangeHskVersion={handleChangeHskVersion}
                  bookmarks={bookmarks}
                  onToggleWordBookmark={handleToggleWordBookmark}
                  onToggleSentenceBookmark={handleToggleSentenceBookmark}
                  srsMap={srsMap}
                  onRateSrs={handleRateSrs}
                  launchIntent={explorerIntent}
                />
              )}

              {activeTab === 'pinyin' && <PinyinChartTab lang={lang} />}

              {activeTab === 'my-list' && (
                <MyListTab
                  words={localizedWords}
                  bookmarks={bookmarks}
                  lang={lang}
                  onToggleWordBookmark={handleToggleWordBookmark}
                  onToggleSentenceBookmark={handleToggleSentenceBookmark}
                  onBattleSavedWords={handleBattleSavedWords}
                />
              )}

              {activeTab === 'battle' && (
                <Lobby
                  words={localizedWords}
                  lang={lang}
                  hskVersion={hskVersion}
                  onChangeHskVersion={handleChangeHskVersion}
                  dueCount={srsStats.dueCount}
                  onStartSrsReview={handleStartSrsReview}
                  selectedScopeId={selectedScopeId}
                  onSelectScope={(id) => {
                    setCustomBattleDay(null);
                    setCustomBattleWords(null);
                    setSelectedScopeId(id);
                  }}
                  selectedHeroId={selectedHeroId}
                  onSelectHero={setSelectedHeroId}
                  user={user}
                  onStartBattle={handleStartBattle}
                  onStartPvp={handleStartPvp}
                  onGoToRoadmap={() => setActiveTab('roadmap')}
                />
              )}

              <Footer lang={lang} />
            </div>
          </main>

          <AuthModal
            isOpen={isAuthModalOpen}
            onClose={() => setIsAuthModalOpen(false)}
            lang={lang}
            currentUser={user}
            progress={progress}
            onLoginSuccess={handleLoginSuccess}
            onUpdateNickname={handleUpdateNickname}
            onImportProgress={handleImportProgress}
          />

          <SettingsModal
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            lang={lang}
            onChangeLang={handleChangeLang}
            voiceSettings={voiceSettings}
            onChangeVoiceSettings={handleChangeVoiceSettings}
          />
        </div>
      )}

      {/* Persistent YouTube Battle Music controller: preloaded silently, auto-starts on battle entry */}
      <MusicPlayer ref={musicRef} isBattle={screen === 'battle'} lang={lang} />
    </>
  );
}

import React, { useMemo, useState } from 'react';
import hsk1Words from './data/hsk1.json';
import { BATTLE_SCOPES, HERO_CLASSES } from './data/gameData';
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
import Sidebar from './components/Sidebar';
import RoadmapTab from './components/RoadmapTab';
import Explorer from './components/Explorer';
import MyListTab from './components/MyListTab';
import Lobby from './components/Lobby';
import BattleScreen from './components/BattleScreen';
import AuthModal from './components/AuthModal';
import MusicPlayer from './components/MusicPlayer';

function pickBotHero(playerHeroId) {
  const others = HERO_CLASSES.filter((h) => h.id !== playerHeroId);
  return others[Math.floor(Math.random() * others.length)] || HERO_CLASSES[2];
}

export default function App() {
  const [user, setUser] = useState(() => loadUser());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const [lang, setLang] = useState(() => {
    try {
      return window.localStorage.getItem('hsk1_ppg_lang') || 'vi';
    } catch {
      return 'vi';
    }
  });

  const [screen, setScreen] = useState('lobby'); // 'lobby' | 'battle'
  const [activeTab, setActiveTab] = useState('battle'); // 'roadmap' | 'explore' | 'my-list' | 'battle'
  const [selectedScopeId, setSelectedScopeId] = useState('all');
  const [customBattleDay, setCustomBattleDay] = useState(null); // number | null
  const [customBattleWords, setCustomBattleWords] = useState(null); // array | null
  const [selectedHeroId, setSelectedHeroId] = useState('swordsman');
  const [botHero, setBotHero] = useState(() => pickBotHero('swordsman'));

  const [progress, setProgress] = useState(() => loadProgress(getProgressStorageKey(loadUser())));
  const [bookmarks, setBookmarks] = useState(() => loadBookmarks(loadUser()));
  const [toastMessage, setToastMessage] = useState(null);

  const storageKey = useMemo(() => getProgressStorageKey(user), [user]);

  // Dynamically localize all 150 HSK 1 words for Việt-Trung or Anh-Trung
  const localizedWords = useMemo(() => {
    if (lang === 'en') {
      return hsk1Words.map((w) => ({
        ...w,
        meaning: w.meaning_en || w.meaning,
        example_meaning: w.example_meaning_en || w.example_meaning,
      }));
    }
    return hsk1Words;
  }, [lang]);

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
        ? '🇬🇧 Đã chuyển sang chế độ Anh – Trung'
        : '🇻🇳 Đã chuyển sang chế độ Việt – Trung'
    );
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
    setIsAuthModalOpen(false);
    showToast(`👋 Xin chào ${loggedInUser.nickname}! Đã lưu tiến độ vào tài khoản.`);
  };

  const handleUpdateNickname = (newNickname) => {
    if (!user) return;
    const updated = updateNickname(user, newNickname);
    setUser(updated);
    showToast(`✅ Đã đổi tên hiển thị thành "${updated.nickname}"!`);
  };

  const handleLogout = () => {
    logoutUser();
    setUser(null);
    setProgress(loadProgress(getProgressStorageKey(null)));
    setBookmarks(loadBookmarks(null));
    showToast('Đã đăng xuất. Bạn vẫn có thể học ở chế độ Khách.');
  };

  const handleImportProgress = (importedProgress) => {
    persistProgress(importedProgress);
    showToast('📂 Đã khôi phục tiến độ học HSK 1 thành công!');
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
    if (customBattleWords) {
      return {
        id: 'saved-words',
        label: `Mục của tôi (${customBattleWords.length} từ khó)`,
        subtitle: 'Ôn tập từ vựng bạn đã đánh dấu',
        minLesson: 1,
        maxLesson: 15,
      };
    }
    if (customBattleDay != null) {
      return {
        id: `day-${customBattleDay}`,
        label: `Ngày ${customBattleDay} (Bài ${customBattleDay})`,
        subtitle: `Ôn tập 10 từ Bài ${customBattleDay}`,
        minLesson: customBattleDay,
        maxLesson: customBattleDay,
      };
    }
    return BATTLE_SCOPES.find((s) => s.id === selectedScopeId) || BATTLE_SCOPES[0];
  }, [selectedScopeId, customBattleDay, customBattleWords]);

  const selectedHero = useMemo(
    () => HERO_CLASSES.find((h) => h.id === selectedHeroId) || HERO_CLASSES[0],
    [selectedHeroId]
  );

  const scopeWords = useMemo(() => {
    if (customBattleWords && customBattleWords.length > 0) {
      return customBattleWords;
    }
    return localizedWords.filter(
      (w) => w.lesson >= selectedScope.minLesson && w.lesson <= selectedScope.maxLesson
    );
  }, [localizedWords, selectedScope, customBattleWords]);

  const handleStartBattle = () => {
    setCustomBattleDay(null);
    setCustomBattleWords(null);
    setBotHero(pickBotHero(selectedHero.id));
    setScreen('battle');
  };

  const handlePracticeDayInBattle = (dayNum) => {
    setCustomBattleWords(null);
    setCustomBattleDay(dayNum);
    setBotHero(pickBotHero(selectedHero.id));
    setScreen('battle');
  };

  const handleBattleSavedWords = (savedList) => {
    if (!savedList || savedList.length < 4) return;
    setCustomBattleDay(null);
    setCustomBattleWords(savedList);
    setBotHero(pickBotHero(selectedHero.id));
    setScreen('battle');
  };

  const savedTotalCount =
    (bookmarks.wordIds?.length || 0) + (bookmarks.sentences?.length || 0);

  if (screen === 'battle') {
    return (
      <>
        <BattleScreen
          playerHero={selectedHero}
          botHero={botHero}
          playerSkin="classic"
          botSkin="classic"
          arenaBg="starry"
          playerName={user?.nickname || null}
          lang={lang}
          scope={selectedScope}
          scopeWords={scopeWords}
          onExitToLobby={() => {
            setCustomBattleDay(null);
            setCustomBattleWords(null);
            setScreen('lobby');
          }}
        />
        {/* Music Player ONLY shown during active 3D battle */}
        <MusicPlayer isBattle />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#1E293B]">
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        totalWords={localizedWords.length}
        completedDaysCount={progress.completedDays.length}
        savedCount={savedTotalCount}
        lang={lang}
        onChangeLang={handleChangeLang}
        user={user}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      {toastMessage && (
        <div className="fixed right-6 top-5 z-50 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-[#1E293B] shadow-lg">
          {toastMessage}
        </div>
      )}

      <main className="min-h-screen pl-[220px]">
        <div className="mx-auto max-w-[1280px] px-6 py-6 lg:px-8">
          {activeTab === 'roadmap' && (
            <RoadmapTab
              words={localizedWords}
              progress={progress}
              onToggleDayComplete={handleToggleDayComplete}
              selectedSkinId="classic"
              onPracticeDayInBattle={handlePracticeDayInBattle}
            />
          )}

          {activeTab === 'explore' && (
            <Explorer
              words={localizedWords}
              lang={lang}
              bookmarks={bookmarks}
              onToggleWordBookmark={handleToggleWordBookmark}
              onToggleSentenceBookmark={handleToggleSentenceBookmark}
            />
          )}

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
              selectedScopeId={selectedScopeId}
              onSelectScope={(id) => {
                setCustomBattleDay(null);
                setCustomBattleWords(null);
                setSelectedScopeId(id);
              }}
              selectedHeroId={selectedHeroId}
              onSelectHero={setSelectedHeroId}
              selectedSkinId="classic"
              arenaBg="starry"
              user={user}
              onStartBattle={handleStartBattle}
              onGoToRoadmap={() => setActiveTab('roadmap')}
            />
          )}
        </div>
      </main>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        currentUser={user}
        progress={progress}
        onLoginSuccess={handleLoginSuccess}
        onUpdateNickname={handleUpdateNickname}
        onImportProgress={handleImportProgress}
      />
    </div>
  );
}

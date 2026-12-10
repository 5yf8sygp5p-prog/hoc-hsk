import React, { useMemo, useState } from 'react';
import hsk1Words from './data/hsk1.json';
import { BATTLE_SCOPES, HERO_CLASSES } from './data/gameData';
import {
  loadProgress,
  saveProgress,
  getUnlockedSkinIds,
  performDailyCheckIn,
  simulateNextDayCheckIn,
  toggleDayComplete,
} from './data/skinsAndProgress';
import {
  loadUser,
  saveUser,
  logoutUser,
  updateNickname,
  getProgressStorageKey,
} from './data/authStore';
import Sidebar from './components/Sidebar';
import RoadmapTab from './components/RoadmapTab';
import Explorer from './components/Explorer';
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

  const [screen, setScreen] = useState('lobby'); // 'lobby' | 'battle'
  const [activeTab, setActiveTab] = useState('battle'); // 'roadmap' | 'explore' | 'battle'
  const [selectedScopeId, setSelectedScopeId] = useState('all');
  const [customBattleDay, setCustomBattleDay] = useState(null); // number | null
  const [selectedHeroId, setSelectedHeroId] = useState('swordsman');
  const [arenaBg, setArenaBg] = useState('starry'); // 'starry' | 'townsville'
  const [botHero, setBotHero] = useState(() => pickBotHero('swordsman'));

  const [progress, setProgress] = useState(() => loadProgress(getProgressStorageKey(loadUser())));
  const [toastMessage, setToastMessage] = useState(null);

  const storageKey = useMemo(() => getProgressStorageKey(user), [user]);

  const unlockedSkinIds = useMemo(
    () => getUnlockedSkinIds(progress.checkInDays),
    [progress.checkInDays]
  );

  const selectedSkinId = unlockedSkinIds.includes(progress.selectedSkinId)
    ? progress.selectedSkinId
    : 'classic';

  const showToast = (msg) => {
    setToastMessage(msg);
    window.clearTimeout(window.__hsk1ToastTimer);
    window.__hsk1ToastTimer = window.setTimeout(() => setToastMessage(null), 3500);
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
    // If new account has 0 progress, carry over current guest progress seamlessly!
    const hasAccountData =
      existingAccountProgress.checkInDays > 0 ||
      existingAccountProgress.completedDays.length > 0 ||
      existingAccountProgress.stars > 0;
    const merged = hasAccountData ? existingAccountProgress : saveProgress(progress, userKey);
    setProgress(merged);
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
    showToast('Đã đăng xuất. Bạn vẫn có thể học ở chế độ Khách.');
  };

  const handleImportProgress = (importedProgress) => {
    persistProgress(importedProgress);
    showToast('📂 Đã khôi phục tiến độ học HSK 1 thành công!');
  };

  const handleSelectSkin = (skinId) => {
    if (!unlockedSkinIds.includes(skinId)) return;
    persistProgress({ ...progress, selectedSkinId: skinId });
  };

  const handleCheckIn = () => {
    const { nextState, newlyUnlockedSkin } = performDailyCheckIn(progress);
    persistProgress(nextState);
    if (newlyUnlockedSkin) {
      showToast(`🎉 Chúc mừng! Bạn đã mở khóa trang phục "${newlyUnlockedSkin.name}"!`);
    } else {
      showToast('✅ Điểm danh thành công! +50 ⭐ Sao HSK');
    }
  };

  const handleSimulateNextDay = () => {
    const { nextState, newlyUnlockedSkin } = simulateNextDayCheckIn(progress);
    persistProgress(nextState);
    if (newlyUnlockedSkin) {
      showToast(
        `🎉 Đạt mốc ${nextState.checkInDays} ngày! Mở khóa trang phục "${newlyUnlockedSkin.name}"!`
      );
    } else {
      showToast(`⭐ Đã cộng +1 ngày điểm danh (Tổng: ${nextState.checkInDays} ngày)`);
    }
  };

  const handleToggleDayComplete = (dayNum) => {
    const next = toggleDayComplete(progress, dayNum);
    persistProgress(next);
  };

  const selectedScope = useMemo(() => {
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
  }, [selectedScopeId, customBattleDay]);

  const selectedHero = useMemo(
    () => HERO_CLASSES.find((h) => h.id === selectedHeroId) || HERO_CLASSES[0],
    [selectedHeroId]
  );

  const scopeWords = useMemo(
    () =>
      hsk1Words.filter(
        (w) => w.lesson >= selectedScope.minLesson && w.lesson <= selectedScope.maxLesson
      ),
    [selectedScope]
  );

  const handleStartBattle = () => {
    setCustomBattleDay(null);
    setBotHero(pickBotHero(selectedHero.id));
    setScreen('battle');
  };

  const handlePracticeDayInBattle = (dayNum) => {
    setCustomBattleDay(dayNum);
    setBotHero(pickBotHero(selectedHero.id));
    setScreen('battle');
  };

  return (
    <>
      {screen === 'battle' ? (
        <BattleScreen
          playerHero={selectedHero}
          botHero={botHero}
          playerSkin="classic"
          botSkin="classic"
          arenaBg="starry"
          playerName={user?.nickname || null}
          scope={selectedScope}
          scopeWords={scopeWords}
          onExitToLobby={() => {
            setCustomBattleDay(null);
            setScreen('lobby');
          }}
        />
      ) : (
        <div className="min-h-screen bg-[#F5F7FA] text-[#1E293B]">
          <Sidebar
            activeTab={activeTab}
            onTabChange={setActiveTab}
            totalWords={hsk1Words.length}
            completedDaysCount={progress.completedDays.length}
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
                  words={hsk1Words}
                  progress={progress}
                  onCheckIn={handleCheckIn}
                  onSimulateNextDay={handleSimulateNextDay}
                  onToggleDayComplete={handleToggleDayComplete}
                  selectedSkinId="classic"
                  onSelectSkin={handleSelectSkin}
                  onPracticeDayInBattle={handlePracticeDayInBattle}
                />
              )}

              {activeTab === 'explore' && <Explorer words={hsk1Words} />}

              {activeTab === 'battle' && (
                <Lobby
                  words={hsk1Words}
                  selectedScopeId={selectedScopeId}
                  onSelectScope={(id) => {
                    setCustomBattleDay(null);
                    setSelectedScopeId(id);
                  }}
                  selectedHeroId={selectedHeroId}
                  onSelectHero={setSelectedHeroId}
                  selectedSkinId="classic"
                  onSelectSkin={handleSelectSkin}
                  unlockedSkinIds={unlockedSkinIds}
                  arenaBg="starry"
                  onSelectArenaBg={setArenaBg}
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
      )}
      <MusicPlayer isBattle={screen === 'battle'} />
    </>
  );
}

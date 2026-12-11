import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Download,
  Upload,
  UserCheck,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  LogIn,
  UserPlus,
  Settings2,
} from 'lucide-react';
import {
  saveUser,
  loadSavedAccounts,
  registerAccountWithPassword,
  signInWithPassword,
  exportProgressJson,
  parseImportedProgress,
  getAvatarInitial,
  getAvatarColor,
} from '../data/authStore.js';
import {
  isRealOAuthConfigured,
  signInWithRealOAuth,
  saveFirebaseConfigJson,
} from '../utils/firebaseAuth.js';
import { tr } from '../data/i18n.js';

function GoogleIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.51 5.51 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.57-5.15 3.57-8.65z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.29v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.29v-3.1H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.39l3.99-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.61l3.99 3.1C6.23 6.88 8.88 4.77 12 4.77z"
      />
    </svg>
  );
}

function FacebookIcon({ className = 'h-5 w-5', color = '#FFFFFF' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill={color}
        d="M22.675 0H1.325C.593 0 0 .593 0 1.325v21.351C0 23.407.593 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.73 0 1.323-.593 1.323-1.325V1.325C24 .593 23.407 0 22.675 0z"
      />
    </svg>
  );
}

export default function AuthModal({
  isOpen,
  onClose,
  currentUser,
  progress,
  lang = 'vi',
  onLoginSuccess,
  onUpdateNickname,
  onImportProgress,
}) {
  const [authTab, setAuthTab] = useState('login'); // 'login' | 'register'
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [editNickname, setEditNickname] = useState('');
  const [savedAccounts, setSavedAccounts] = useState([]);
  const [oauthReady, setOauthReady] = useState(() => isRealOAuthConfigured());
  const [showFirebaseSetup, setShowFirebaseSetup] = useState(false);
  const [firebaseSnippet, setFirebaseSnippet] = useState('');
  const [busyOAuth, setBusyOAuth] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    setStatusMsg('');
    setOauthReady(isRealOAuthConfigured());
    const accounts = loadSavedAccounts();
    setSavedAccounts(accounts);
    if (currentUser) {
      setEditNickname(currentUser.nickname || '');
    } else {
      setAuthTab(accounts.length > 0 ? 'login' : 'register');
      setUsernameOrEmail('');
      setPassword('');
      setNickname('');
    }
  }, [isOpen, currentUser]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleOAuthClick = async (provider) => {
    setErrorMsg('');
    setStatusMsg('');

    if (isRealOAuthConfigured()) {
      try {
        setBusyOAuth(true);
        const oauthUser = await signInWithRealOAuth(provider);
        const saved = saveUser(oauthUser);
        onLoginSuccess?.(saved);
        onClose?.();
      } catch (err) {
        setErrorMsg(
          tr(
            lang,
            `Đăng nhập ${provider === 'facebook' ? 'Facebook' : 'Google'} thất bại: ${err?.message || 'Đã hủy cửa sổ đăng nhập.'}`,
            `${provider === 'facebook' ? 'Facebook' : 'Google'} sign-in failed: ${err?.message || 'Popup closed.'}`
          )
        );
      } finally {
        setBusyOAuth(false);
      }
      return;
    }

    // If an existing account of this provider is saved on this browser, 1-click sign back in!
    const existingProviderAcc = savedAccounts.find((a) => a.provider === provider && !a.passwordHash);
    if (existingProviderAcc) {
      const saved = saveUser(existingProviderAcc);
      onLoginSuccess?.(saved);
      onClose?.();
      return;
    }

    // Otherwise open Firebase OAuth setup hint OR switch cleanly to Register with email pre-focused
    setShowFirebaseSetup(true);
    setErrorMsg(
      tr(
        lang,
        'Để bật cửa sổ đăng nhập Google/Facebook OAuth thật trên tên miền của bạn, hãy dán cấu hình Firebase Web vào ô bên dưới — hoặc tạo tài khoản Email & Mật khẩu ngay bên dưới để đăng nhập mọi lúc!',
        'To enable live Google/Facebook OAuth popups on your domain, paste your Firebase Web Config below — or create an Email & Password account right below!'
      )
    );
  };

  const handleSaveFirebaseConfig = () => {
    try {
      saveFirebaseConfigJson(firebaseSnippet);
      setOauthReady(true);
      setShowFirebaseSetup(false);
      setErrorMsg('');
      setStatusMsg(
        tr(
          lang,
          'Đã kết nối Firebase OAuth! Bây giờ bạn có thể bấm nút Google hoặc Facebook để mở cửa sổ đăng nhập thật.',
          'Firebase OAuth connected! Click Google or Facebook above to sign in with a live popup.'
        )
      );
    } catch {
      setErrorMsg(
        tr(
          lang,
          'Không tìm thấy apiKey và authDomain hợp lệ trong đoạn mã bạn dán.',
          'Could not find valid apiKey and authDomain in the pasted config.'
        )
      );
    }
  };

  const handlePasswordAuth = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');

    try {
      if (authTab === 'register') {
        const created = registerAccountWithPassword({
          usernameOrEmail,
          password,
          nickname: nickname.trim() || usernameOrEmail.split('@')[0],
          provider: 'account',
        });
        onLoginSuccess?.(created);
        onClose?.();
      } else {
        const logged = signInWithPassword({ usernameOrEmail, password });
        onLoginSuccess?.(logged);
        onClose?.();
      }
    } catch (err) {
      const code = err?.message;
      if (code === 'INVALID_CREDENTIALS') {
        setErrorMsg(
          tr(
            lang,
            'Vui lòng nhập Email/Tên đăng nhập và mật khẩu tối thiểu 4 ký tự.',
            'Please enter an email/username and a password of at least 4 characters.'
          )
        );
      } else if (code === 'ACCOUNT_EXISTS') {
        setErrorMsg(
          tr(
            lang,
            'Tài khoản này đã tồn tại! Hãy chuyển sang tab Đăng nhập.',
            'This account already exists! Switch to the Sign In tab.'
          )
        );
      } else if (code === 'ACCOUNT_NOT_FOUND') {
        setErrorMsg(
          tr(
            lang,
            'Chưa tìm thấy tài khoản này trên trình duyệt. Hãy bấm Đăng ký mới hoặc nhập file sao lưu.',
            'Account not found on this browser. Please Sign Up or import a backup file.'
          )
        );
      } else if (code === 'WRONG_PASSWORD') {
        setErrorMsg(tr(lang, 'Mật khẩu chưa chính xác.', 'Incorrect password.'));
      } else {
        setErrorMsg(tr(lang, 'Không thể đăng nhập. Thử lại nhé.', 'Sign-in failed. Please try again.'));
      }
    }
  };

  const handleQuickSwitchAccount = (acc) => {
    if (acc.passwordHash) {
      setAuthTab('login');
      setUsernameOrEmail(acc.email || acc.nickname);
      setStatusMsg(
        tr(
          lang,
          `Nhập mật khẩu cho tài khoản "${acc.nickname}" để đăng nhập.`,
          `Enter the password for "${acc.nickname}" to sign in.`
        )
      );
      return;
    }
    const saved = saveUser(acc);
    onLoginSuccess?.(saved);
    onClose?.();
  };

  const handleNicknameSave = (e) => {
    e.preventDefault();
    const trimmed = editNickname.trim();
    if (!trimmed) {
      setErrorMsg(tr(lang, 'Tên hiển thị không được để trống.', 'Nickname cannot be empty.'));
      return;
    }
    setErrorMsg('');
    onUpdateNickname?.(trimmed);
    setStatusMsg(tr(lang, 'Đã cập nhật tên hiển thị!', 'Nickname updated!'));
  };

  const handleExport = () => {
    try {
      const filename = exportProgressJson(currentUser, progress);
      setErrorMsg('');
      setStatusMsg(
        tr(lang, `Đã tải file sao lưu "${filename}".`, `Downloaded backup "${filename}".`)
      );
    } catch {
      setErrorMsg(tr(lang, 'Không thể xuất file sao lưu.', 'Failed to export backup.'));
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const imported = parseImportedProgress(text);
      onImportProgress?.(imported);
      setErrorMsg('');
      setStatusMsg(
        tr(
          lang,
          `Khôi phục thành công (${imported.completedDays.length}/15 bài học)!`,
          `Restored successfully (${imported.completedDays.length}/15 lessons)!`
        )
      );
    } catch {
      setErrorMsg(tr(lang, 'File sao lưu không hợp lệ.', 'Invalid backup file.'));
    }
  };

  const avatarBg =
    currentUser?.avatarColor || getAvatarColor(currentUser?.id || currentUser?.nickname);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="relative max-h-[92vh] w-full max-w-[460px] overflow-y-auto rounded-[20px] border border-[#E2E8F0] bg-white shadow-2xl">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#10B981] via-[#14B8A6] to-[#3B82F6]" />

        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] px-6 py-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#10B981]">
                {currentUser ? <UserCheck className="h-4 w-4" /> : <KeyRound className="h-4 w-4" />}
              </span>
              <h2 className="text-lg font-extrabold tracking-tight text-[#1E293B]">
                {currentUser
                  ? tr(lang, 'Hồ sơ & Sao lưu tiến độ', 'Profile & Progress Backup')
                  : tr(lang, 'Đăng nhập & Lưu tài khoản', 'Sign In & Save Progress')}
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#64748B]">
              {currentUser
                ? tr(
                    lang,
                    'Đổi tên hiển thị hoặc xuất file sao lưu sang thiết bị khác.',
                    'Update your display nickname or export a backup file.'
                  )
                : tr(
                    lang,
                    'Đăng nhập bằng tài khoản có mật khẩu hoặc kết nối Google / Facebook OAuth.',
                    'Sign in with Email & Password or connect Google / Facebook OAuth.'
                  )}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={tr(lang, 'Đóng', 'Close')}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#1E293B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 px-6 py-5">
          {!currentUser ? (
            <>
              {/* Quick Saved Accounts on This Device */}
              {savedAccounts.length > 0 && (
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    {tr(lang, 'Tài khoản đã lưu trên máy này', 'Saved Accounts on This Device')}
                  </span>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {savedAccounts.map((acc) => (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => handleQuickSwitchAccount(acc)}
                        className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-bold text-[#1E293B] transition hover:border-[#10B981] hover:bg-[#ECFDF5]"
                      >
                        <span
                          className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-extrabold text-white"
                          style={{ backgroundColor: acc.avatarColor || '#10B981' }}
                        >
                          {getAvatarInitial(acc.nickname)}
                        </span>
                        <span>{acc.nickname}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Login / Register Tabs */}
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#F1F5F9] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('login');
                    setErrorMsg('');
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-extrabold transition ${
                    authTab === 'login'
                      ? 'bg-white text-[#059669] shadow-xs'
                      : 'text-[#64748B] hover:text-[#1E293B]'
                  }`}
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>{tr(lang, 'Đăng nhập', 'Sign In')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('register');
                    setErrorMsg('');
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-extrabold transition ${
                    authTab === 'register'
                      ? 'bg-white text-[#059669] shadow-xs'
                      : 'text-[#64748B] hover:text-[#1E293B]'
                  }`}
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>{tr(lang, 'Đăng ký mới', 'Create Account')}</span>
                </button>
              </div>

              {/* Working Email/Username + Password Form */}
              <form onSubmit={handlePasswordAuth} className="space-y-3">
                {authTab === 'register' && (
                  <div>
                    <label className="block text-xs font-bold text-[#1E293B]">
                      {tr(lang, 'Tên hiển thị (Nickname)', 'Display Nickname')} *
                    </label>
                    <input
                      type="text"
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      maxLength={32}
                      placeholder={tr(lang, 'VD: Trường HSK, Tiểu Minh...', 'e.g. Alex, Mei...')}
                      className="mt-1 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-[#1E293B]">
                    {tr(lang, 'Email hoặc Tên đăng nhập', 'Email or Username')} *
                  </label>
                  <input
                    type="text"
                    value={usernameOrEmail}
                    onChange={(e) => setUsernameOrEmail(e.target.value)}
                    placeholder="ban@gmail.com"
                    className="mt-1 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1E293B]">
                    {tr(lang, 'Mật khẩu', 'Password')} *
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={tr(lang, 'Tối thiểu 4 ký tự', 'At least 4 characters')}
                    className="mt-1 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20"
                  />
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#059669]"
                >
                  {authTab === 'register'
                    ? tr(lang, 'Tạo tài khoản & Lưu tiến độ', 'Create Account & Save Progress')
                    : tr(lang, 'Đăng nhập vào tài khoản', 'Sign In')}
                </button>
              </form>

              {/* Divider */}
              <div className="relative py-1">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#E2E8F0]" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-white px-3 text-[11px] font-semibold text-[#94A3B8]">
                    {tr(lang, 'Hoặc OAuth (Google / Facebook)', 'Or OAuth (Google / Facebook)')}
                  </span>
                </div>
              </div>

              {/* Real Firebase Google & Facebook OAuth Buttons */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={busyOAuth}
                  onClick={() => handleOAuthClick('google')}
                  className="flex items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2.5 text-xs font-bold text-[#1E293B] transition hover:bg-[#F8FAFC]"
                >
                  <GoogleIcon className="h-4 w-4 shrink-0" />
                  <span>Google {oauthReady ? '✓' : ''}</span>
                </button>

                <button
                  type="button"
                  disabled={busyOAuth}
                  onClick={() => handleOAuthClick('facebook')}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#1877F2] px-3 py-2.5 text-xs font-bold text-white transition hover:bg-[#166FE5]"
                >
                  <FacebookIcon className="h-4 w-4 shrink-0" />
                  <span>Facebook {oauthReady ? '✓' : ''}</span>
                </button>
              </div>

              {/* Optional Firebase Web Config Paste Panel */}
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                <button
                  type="button"
                  onClick={() => setShowFirebaseSetup((v) => !v)}
                  className="flex w-full items-center justify-between text-left text-[11px] font-bold text-[#475569]"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Settings2 className="h-3.5 w-3.5 text-[#10B981]" />
                    {oauthReady
                      ? tr(lang, 'Firebase OAuth đã kết nối ✓', 'Firebase OAuth Connected ✓')
                      : tr(
                          lang,
                          'Cài đặt cửa sổ Google/Facebook OAuth thật (Firebase)',
                          'Configure Live Google/Facebook OAuth (Firebase)'
                        )}
                  </span>
                  <span className="text-[#10B981]">{showFirebaseSetup ? '−' : '+'}</span>
                </button>

                {showFirebaseSetup && (
                  <div className="mt-2.5 space-y-2">
                    <p className="text-[11px] leading-relaxed text-[#64748B]">
                      {tr(
                        lang,
                        'Dán đoạn firebaseConfig (apiKey, authDomain, projectId) từ Firebase Console để mở popup Google/Facebook thật trên tên miền của bạn:',
                        'Paste your firebaseConfig (apiKey, authDomain, projectId) from Firebase Console to enable live Google/Facebook popups:'
                      )}
                    </p>
                    <textarea
                      rows={3}
                      value={firebaseSnippet}
                      onChange={(e) => setFirebaseSnippet(e.target.value)}
                      placeholder={'{ apiKey: "AIza...", authDomain: "your-app.firebaseapp.com" }'}
                      className="w-full rounded-lg border border-[#CBD5E1] bg-white p-2 font-mono text-[11px] text-[#1E293B] outline-none focus:border-[#10B981]"
                    />
                    <button
                      type="button"
                      onClick={handleSaveFirebaseConfig}
                      className="rounded-lg bg-[#1E293B] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#334155]"
                    >
                      {tr(lang, 'Lưu cấu hình OAuth', 'Save OAuth Config')}
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            /* Logged-in Profile Management */
            <>
              <div className="flex items-center gap-3.5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-base font-extrabold text-white shadow-sm"
                  style={{ backgroundColor: avatarBg }}
                >
                  {getAvatarInitial(currentUser.nickname)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-extrabold text-[#1E293B]">
                    {currentUser.nickname}
                  </p>
                  {currentUser.email && (
                    <p className="truncate text-xs text-[#64748B]">{currentUser.email}</p>
                  )}
                </div>
              </div>

              <form onSubmit={handleNicknameSave} className="space-y-2">
                <label className="block text-xs font-bold text-[#1E293B]">
                  {tr(lang, 'Đổi tên hiển thị (Nickname)', 'Change Display Nickname')}
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editNickname}
                    onChange={(e) => setEditNickname(e.target.value)}
                    maxLength={32}
                    className="flex-1 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm font-medium text-[#1E293B] outline-none focus:border-[#10B981]"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-[#10B981] px-4 py-2 text-xs font-bold text-white hover:bg-[#059669]"
                  >
                    {tr(lang, 'Lưu tên', 'Save')}
                  </button>
                </div>
              </form>

              <div className="space-y-2 border-t border-[#E2E8F0] pt-3">
                <span className="block text-xs font-bold text-[#1E293B]">
                  {tr(lang, 'Sao lưu & Khôi phục tiến độ (.json)', 'Backup & Restore Progress (.json)')}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleExport}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-xs font-bold text-[#1E293B] hover:bg-white"
                  >
                    <Download className="h-3.5 w-3.5 text-[#10B981]" />
                    <span>{tr(lang, 'Tải file lưu', 'Export JSON')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-xs font-bold text-[#1E293B] hover:bg-white"
                  >
                    <Upload className="h-3.5 w-3.5 text-[#3B82F6]" />
                    <span>{tr(lang, 'Nhập file lưu', 'Import JSON')}</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
              </div>
            </>
          )}

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-2.5 text-xs font-medium text-[#DC2626]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {statusMsg && (
            <div className="flex items-start gap-2 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-2.5 text-xs font-medium text-[#047857]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

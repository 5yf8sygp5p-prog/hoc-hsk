import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Check,
  Download,
  Upload,
  Sparkles,
  UserCheck,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import {
  saveUser,
  exportProgressJson,
  parseImportedProgress,
  getAvatarInitial,
  getAvatarColor,
} from '../data/authStore.js';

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
  onLoginSuccess,
  onUpdateNickname,
  onImportProgress,
}) {
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [editNickname, setEditNickname] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const nicknameInputRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    setStatusMsg('');
    if (currentUser) {
      setEditNickname(currentUser.nickname || '');
    } else {
      setSelectedProvider(null);
      setNickname('');
      setEmail('');
    }
  }, [isOpen, currentUser]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (selectedProvider && nicknameInputRef.current) {
      nicknameInputRef.current.focus();
    }
  }, [selectedProvider]);

  if (!isOpen) return null;

  const handleSelectProvider = (provider) => {
    setSelectedProvider(provider);
    setErrorMsg('');
    setStatusMsg('');
    setTimeout(() => {
      nicknameInputRef.current?.focus();
    }, 20);
  };

  const handleLoginSubmit = (event) => {
    event.preventDefault();
    const trimmedName = nickname.trim();
    if (!trimmedName) {
      setErrorMsg('Vui lòng nhập tên nhân vật (Nickname) trước khi tiếp tục.');
      nicknameInputRef.current?.focus();
      return;
    }

    const saved = saveUser({
      provider: selectedProvider || 'google',
      nickname: trimmedName,
      email: email.trim(),
    });

    if (!saved) {
      setErrorMsg('Không thể tạo hồ sơ tài khoản. Vui lòng thử lại.');
      return;
    }

    onLoginSuccess?.(saved);
    onClose?.();
  };

  const handleNicknameSave = (event) => {
    event.preventDefault();
    const trimmed = editNickname.trim();
    if (!trimmed) {
      setErrorMsg('Tên nhân vật không được để trống.');
      setStatusMsg('');
      return;
    }
    setErrorMsg('');
    onUpdateNickname?.(trimmed);
    setStatusMsg('Đã lưu tên nhân vật mới!');
  };

  const handleExport = () => {
    try {
      const filename = exportProgressJson(currentUser, progress);
      setErrorMsg('');
      setStatusMsg(`Đã tải file sao lưu "${filename}".`);
    } catch {
      setErrorMsg('Không thể xuất file sao lưu. Vui lòng thử lại.');
      setStatusMsg('');
    }
  };

  const handleImportClick = () => {
    setErrorMsg('');
    setStatusMsg('');
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const imported = parseImportedProgress(text);
      onImportProgress?.(imported);
      setErrorMsg('');
      setStatusMsg(
        `Khôi phục thành công! (${imported.completedDays.length}/15 bài học · ${imported.checkInDays} ngày điểm danh)`
      );
    } catch (err) {
      setStatusMsg('');
      setErrorMsg(err?.message || 'Không thể đọc file sao lưu này.');
    }
  };

  const providerLabel =
    (currentUser?.provider || selectedProvider) === 'facebook' ? 'Facebook' : 'Google';
  const avatarBg =
    currentUser?.avatarColor || getAvatarColor(currentUser?.id || currentUser?.nickname);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose?.();
        }
      }}
    >
      <div className="relative w-full max-w-[440px] overflow-hidden rounded-[20px] border border-[#E2E8F0] bg-[#FFFFFF] shadow-2xl">
        {/* Top Accent Bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#10B981] via-[#14B8A6] to-[#3B82F6]" />

        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] px-6 py-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#10B981]">
                {currentUser ? (
                  <UserCheck className="h-4 w-4" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
              </span>
              <h2
                id="auth-modal-title"
                className="text-lg font-extrabold tracking-tight text-[#1E293B]"
              >
                {currentUser ? 'Hồ sơ & Sao lưu tiến độ' : 'Đăng nhập lưu tiến độ'}
              </h2>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
              {currentUser
                ? 'Đổi tên hiển thị hoặc sao lưu tiến độ HSK 1 để mang sang thiết bị khác.'
                : 'Chọn Google hoặc Facebook để đặt tên nhân vật và lưu riêng bài học HSK 1.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onClose?.()}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#1E293B]"
            aria-label="Đóng hộp thoại"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 px-6 py-5">
          {!currentUser ? (
            <>
              {/* Social Provider Buttons */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => handleSelectProvider('google')}
                  className={`flex w-full items-center justify-center gap-3 rounded-[12px] border px-4 py-3 text-sm font-bold transition-all ${
                    selectedProvider === 'google'
                      ? 'border-[#10B981] bg-[#ECFDF5]/60 text-[#1E293B] ring-2 ring-[#10B981]/20'
                      : 'border-[#E2E8F0] bg-[#FFFFFF] text-[#1E293B] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <GoogleIcon className="h-5 w-5 shrink-0" />
                  <span>Tiếp tục với Google</span>
                  {selectedProvider === 'google' && (
                    <Check className="ml-auto h-4 w-4 text-[#10B981]" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectProvider('facebook')}
                  className={`flex w-full items-center justify-center gap-3 rounded-[12px] px-4 py-3 text-sm font-bold text-white transition-all ${
                    selectedProvider === 'facebook'
                      ? 'bg-[#1877F2] ring-2 ring-[#1877F2]/35 ring-offset-2'
                      : 'bg-[#1877F2] hover:bg-[#166FE5]'
                  }`}
                >
                  <FacebookIcon className="h-5 w-5 shrink-0" />
                  <span>Tiếp tục với Facebook</span>
                  {selectedProvider === 'facebook' && (
                    <Check className="ml-auto h-4 w-4 text-white" />
                  )}
                </button>
              </div>

              {/* 1-Step Nickname Form */}
              {selectedProvider && (
                <form
                  onSubmit={handleLoginSubmit}
                  className="space-y-3.5 rounded-[14px] border border-[#E2E8F0] bg-[#F8FAFC] p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1 text-[11px] font-bold text-[#1E293B]">
                      {selectedProvider === 'google' ? (
                        <GoogleIcon className="h-3.5 w-3.5" />
                      ) : (
                        <FacebookIcon className="h-3.5 w-3.5" color="#1877F2" />
                      )}
                      Tài khoản {providerLabel}
                    </span>
                    <span className="text-[11px] font-medium text-[#64748B]">
                      Bước 1/1 · Lưu ngay
                    </span>
                  </div>

                  <div>
                    <label
                      htmlFor="auth-nickname-input"
                      className="block text-xs font-bold text-[#1E293B]"
                    >
                      Đặt tên nhân vật (Nickname) <span className="text-[#EF4444]">*</span>
                    </label>
                    <input
                      ref={nicknameInputRef}
                      id="auth-nickname-input"
                      type="text"
                      value={nickname}
                      onChange={(e) => {
                        setNickname(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      maxLength={32}
                      placeholder="VD: Tiểu Minh, Trường HSK..."
                      className="mt-1.5 w-full rounded-[10px] border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2.5 text-sm font-medium text-[#1E293B] placeholder-[#94A3B8] outline-none transition-all focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="auth-email-input"
                      className="block text-xs font-semibold text-[#475569]"
                    >
                      Email <span className="font-normal text-[#94A3B8]">(không bắt buộc)</span>
                    </label>
                    <input
                      id="auth-email-input"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ban@example.com"
                      className="mt-1.5 w-full rounded-[10px] border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#1E293B] placeholder-[#94A3B8] outline-none transition-all focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20"
                    />
                  </div>

                  {errorMsg && (
                    <div className="flex items-start gap-2 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#DC2626]">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 rounded-[11px] bg-[#10B981] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#059669]"
                  >
                    <Check className="h-4 w-4" />
                    <span>Xác nhận &amp; Lưu tiến độ</span>
                  </button>
                </form>
              )}

              <div className="flex items-center gap-2 rounded-[12px] bg-[#F8FAFC] px-3.5 py-2.5 text-[11px] text-[#64748B]">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#10B981]" />
                <span>
                  Tiến độ học HSK 1 được lưu riêng theo tài khoản trên trình duyệt và có thể xuất file{' '}
                  <strong className="text-[#1E293B]">.json</strong> bất cứ lúc nào.
                </span>
              </div>
            </>
          ) : (
            <>
              {/* Logged-in Profile Summary */}
              <div className="flex items-center gap-3.5 rounded-[14px] border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-base font-extrabold text-white shadow-sm"
                  style={{ backgroundColor: avatarBg }}
                  aria-hidden="true"
                >
                  {getAvatarInitial(currentUser.nickname)}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-base font-extrabold text-[#1E293B]">
                      {currentUser.nickname}
                    </p>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        currentUser.provider === 'facebook'
                          ? 'bg-[#EFF6FF] text-[#1877F2]'
                          : 'border border-[#E2E8F0] bg-[#FFFFFF] text-[#334155]'
                      }`}
                    >
                      {currentUser.provider === 'facebook' ? (
                        <FacebookIcon className="h-3 w-3" color="#1877F2" />
                      ) : (
                        <GoogleIcon className="h-3 w-3" />
                      )}
                      {providerLabel}
                    </span>
                  </div>
                  {currentUser.email ? (
                    <p className="mt-0.5 truncate text-xs text-[#64748B]">{currentUser.email}</p>
                  ) : (
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      Đang lưu tiến độ riêng cho tài khoản này
                    </p>
                  )}
                </div>
              </div>

              {/* Quick Progress Stats */}
              {progress && (
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-center">
                    <p className="text-[11px] font-medium text-[#64748B]">Điểm danh</p>
                    <p className="mt-0.5 text-sm font-extrabold text-[#1E293B]">
                      {progress.checkInDays || 0} ngày
                    </p>
                  </div>
                  <div className="rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-center">
                    <p className="text-[11px] font-medium text-[#64748B]">Bài đã học</p>
                    <p className="mt-0.5 text-sm font-extrabold text-[#059669]">
                      {Array.isArray(progress.completedDays) ? progress.completedDays.length : 0}/15
                    </p>
                  </div>
                  <div className="rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-center">
                    <p className="text-[11px] font-medium text-[#64748B]">Sao HSK</p>
                    <p className="mt-0.5 text-sm font-extrabold text-[#D97706]">
                      {progress.stars || 0} ★
                    </p>
                  </div>
                </div>
              )}

              {/* Edit Nickname Form */}
              <form onSubmit={handleNicknameSave} className="space-y-2">
                <label
                  htmlFor="auth-edit-nickname"
                  className="block text-xs font-bold text-[#1E293B]"
                >
                  Đổi tên nhân vật (Nickname)
                </label>
                <div className="flex gap-2">
                  <input
                    id="auth-edit-nickname"
                    type="text"
                    value={editNickname}
                    onChange={(e) => {
                      setEditNickname(e.target.value);
                      if (errorMsg) setErrorMsg('');
                      if (statusMsg) setStatusMsg('');
                    }}
                    maxLength={32}
                    placeholder="Nhập tên nhân vật mới..."
                    className="min-w-0 flex-1 rounded-[10px] border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2 text-sm font-medium text-[#1E293B] placeholder-[#94A3B8] outline-none transition-all focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-[10px] bg-[#10B981] px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-[#059669]"
                  >
                    Lưu tên mới
                  </button>
                </div>
              </form>

              {/* Feedback Messages */}
              {errorMsg && (
                <div className="flex items-start gap-2 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#DC2626]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {statusMsg && (
                <div className="flex items-start gap-2 rounded-[10px] border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-2 text-xs font-semibold text-[#059669]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{statusMsg}</span>
                </div>
              )}

              {/* Backup & Restore */}
              <div className="space-y-2.5 border-t border-[#E2E8F0] pt-4">
                <p className="text-xs font-bold text-[#1E293B]">
                  Sao lưu &amp; mang tiến độ đi mọi nơi
                </p>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={handleExport}
                    className="flex items-center justify-center gap-2 rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2.5 text-xs font-bold text-[#1E293B] transition-colors hover:border-[#10B981] hover:bg-[#ECFDF5] hover:text-[#059669]"
                  >
                    <Download className="h-4 w-4 shrink-0 text-[#10B981]" />
                    <span>Tải file sao lưu tiến độ (.json)</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleImportClick}
                    className="flex items-center justify-center gap-2 rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2.5 text-xs font-bold text-[#1E293B] transition-colors hover:border-[#3B82F6] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                  >
                    <Upload className="h-4 w-4 shrink-0 text-[#3B82F6]" />
                    <span>Khôi phục từ file (.json)</span>
                  </button>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

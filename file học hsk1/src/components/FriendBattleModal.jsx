import React, { useEffect, useRef, useState } from 'react';
import { Copy, Loader2, LogIn, Plus, Settings2, Users, X } from 'lucide-react';
import { tr } from '../data/i18n';
import { saveFirebaseConfigJson } from '../utils/firebaseAuth';
import {
  cancelRoom,
  createRoom,
  isFirestoreConfigured,
  joinRoom,
  subscribeRoom,
} from '../utils/firestoreService';

function errorText(lang, err) {
  const code = err?.message || '';
  const map = {
    ROOM_NOT_FOUND: tr(lang, 'Không tìm thấy phòng với mã này.', 'No room found with this code.'),
    ROOM_FULL: tr(lang, 'Phòng đã đầy hoặc đã bắt đầu.', 'This room is full or already started.'),
    OWN_ROOM: tr(lang, 'Bạn không thể vào phòng do chính mình tạo.', 'You cannot join your own room.'),
    NOT_ENOUGH_WORDS: tr(lang, 'Không đủ từ vựng để tạo 15 câu hỏi.', 'Not enough words to build 15 questions.'),
  };
  if (map[code]) return map[code];
  if (/permission|PERMISSION/i.test(code)) {
    return tr(
      lang,
      'Firestore từ chối quyền truy cập. Hãy bật Anonymous Auth và dán firestore.rules vào Firebase Console.',
      'Firestore denied access. Enable Anonymous Auth and publish firestore.rules in the Firebase Console.'
    );
  }
  return tr(lang, 'Có lỗi kết nối: ', 'Connection error: ') + code;
}

export default function FriendBattleModal({
  isOpen,
  onClose,
  lang = 'vi',
  user,
  heroId,
  words = [],
  onStartPvp,
}) {
  const [step, setStep] = useState('menu'); // 'menu' | 'hosting' | 'joining'
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [codeInput, setCodeInput] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [configText, setConfigText] = useState('');
  const [configured, setConfigured] = useState(isFirestoreConfigured());
  const [copied, setCopied] = useState(false);
  const startedRef = useRef(false);
  const roleRef = useRef(null);

  const nickname = user?.nickname || tr(lang, 'Khách', 'Guest');

  // Reset whenever the modal is (re)opened
  useEffect(() => {
    if (isOpen) {
      setStep('menu');
      setError('');
      setCodeInput('');
      setRoomCode('');
      setBusy(false);
      setConfigured(isFirestoreConfigured());
      startedRef.current = false;
    }
  }, [isOpen]);

  // Watch the room: both host and guest start as soon as status becomes 'playing'
  useEffect(() => {
    if (!roomCode || !roleRef.current) return undefined;
    const off = subscribeRoom(
      roomCode,
      (room) => {
        if (room && room.status === 'playing' && !startedRef.current) {
          startedRef.current = true;
          onStartPvp?.({ code: roomCode, role: roleRef.current, room });
        }
      },
      (err) => setError(errorText(lang, err))
    );
    return off;
  }, [roomCode, lang, onStartPvp]);

  if (!isOpen) return null;

  const close = () => {
    if (step === 'hosting' && roomCode && !startedRef.current) cancelRoom(roomCode);
    onClose?.();
  };

  const handleSaveConfig = () => {
    try {
      saveFirebaseConfigJson(configText);
      if (!isFirestoreConfigured()) {
        setError(
          tr(lang, 'Cấu hình cần có projectId để dùng Firestore.', 'The config must include projectId to use Firestore.')
        );
        return;
      }
      setConfigured(true);
      setError('');
    } catch {
      setError(tr(lang, 'Không đọc được cấu hình Firebase.', 'Could not read the Firebase config.'));
    }
  };

  const handleCreate = async () => {
    setBusy(true);
    setError('');
    try {
      const res = await createRoom({ nickname, heroId, words, questionCount: 15 });
      roleRef.current = res.role;
      setRoomCode(res.code);
      setStep('hosting');
    } catch (err) {
      setError(errorText(lang, err));
    } finally {
      setBusy(false);
    }
  };

  const handleJoin = async () => {
    if (codeInput.trim().length !== 6) {
      setError(tr(lang, 'Mã phòng gồm 6 ký tự.', 'Room codes have 6 characters.'));
      return;
    }
    setBusy(true);
    setError('');
    try {
      const res = await joinRoom({ code: codeInput, nickname, heroId });
      roleRef.current = res.role;
      setStep('joining');
      setRoomCode(res.code);
    } catch (err) {
      setError(errorText(lang, err));
    } finally {
      setBusy(false);
    }
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(roomCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
      onClick={close}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-md rounded-[16px] border border-[#E2E8F0] bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ECFDF5] text-[#10B981]">
              <Users className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-lg font-extrabold text-[#1E293B]">
                {tr(lang, 'Đấu với bạn 1–1', '1-vs-1 Friend Battle')}
              </h3>
              <p className="text-xs text-[#64748B]">
                {tr(lang, 'Chơi: ', 'Playing as: ')}
                <strong>{nickname}</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label={tr(lang, 'Đóng', 'Close')}
            className="rounded-lg p-1 text-[#94A3B8] transition hover:bg-[#F1F5F9] hover:text-[#1E293B]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!configured ? (
          <div className="mt-4 space-y-3">
            <div className="flex items-start gap-2 rounded-[10px] border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
              <Settings2 className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                {tr(
                  lang,
                  'Tính năng online cần Firebase. Dán cấu hình Firebase Web App (có apiKey, authDomain, projectId) vào ô bên dưới — chỉ làm một lần.',
                  'Online play needs Firebase. Paste your Firebase Web App config (apiKey, authDomain, projectId) below — one time only.'
                )}
              </p>
            </div>
            <textarea
              value={configText}
              onChange={(e) => setConfigText(e.target.value)}
              rows={5}
              placeholder={'{ apiKey: "...", authDomain: "...", projectId: "...", appId: "..." }'}
              className="w-full rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 font-mono text-xs text-[#1E293B] outline-none focus:border-[#10B981]"
            />
            <button
              type="button"
              onClick={handleSaveConfig}
              className="w-full rounded-[10px] bg-[#10B981] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#059669]"
            >
              {tr(lang, 'Lưu cấu hình', 'Save Config')}
            </button>
          </div>
        ) : step === 'menu' ? (
          <div className="mt-4 space-y-4">
            <button
              type="button"
              disabled={busy}
              onClick={handleCreate}
              className="flex w-full items-center justify-center gap-2 rounded-[12px] bg-[#10B981] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#059669] disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              {tr(lang, 'Tạo phòng mới (mã 6 ký tự)', 'Create a Room (6-char code)')}
            </button>

            <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
              <span className="h-px flex-1 bg-[#E2E8F0]" />
              {tr(lang, 'hoặc nhập mã', 'or enter a code')}
              <span className="h-px flex-1 bg-[#E2E8F0]" />
            </div>

            <div className="flex gap-2">
              <input
                value={codeInput}
                onChange={(e) =>
                  setCodeInput(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))
                }
                placeholder="ABC234"
                maxLength={6}
                className="min-w-0 flex-1 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-center font-mono text-lg font-extrabold tracking-[0.3em] text-[#1E293B] outline-none focus:border-[#10B981]"
              />
              <button
                type="button"
                disabled={busy}
                onClick={handleJoin}
                className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#10B981] bg-[#ECFDF5] px-4 text-sm font-bold text-[#059669] transition hover:bg-[#D1FAE5] disabled:opacity-60"
              >
                <LogIn className="h-4 w-4" />
                {tr(lang, 'Vào', 'Join')}
              </button>
            </div>
            {!user && (
              <p className="text-[11px] text-[#64748B]">
                {tr(
                  lang,
                  'Mẹo: đăng nhập để điểm ELO của bạn được lưu lên Bảng xếp hạng.',
                  'Tip: sign in so your ELO is saved on the leaderboard.'
                )}
              </p>
            )}
          </div>
        ) : step === 'hosting' ? (
          <div className="mt-5 text-center">
            <p className="text-sm font-semibold text-[#475569]">
              {tr(lang, 'Gửi mã này cho bạn bè:', 'Share this code with your friend:')}
            </p>
            <button
              type="button"
              onClick={copyCode}
              className="mx-auto mt-2 flex items-center gap-2 rounded-[12px] border-2 border-dashed border-[#10B981] bg-[#ECFDF5] px-6 py-3 font-mono text-3xl font-extrabold tracking-[0.35em] text-[#047857]"
            >
              {roomCode}
              <Copy className="h-5 w-5 opacity-60" />
            </button>
            <p className="mt-1 h-4 text-xs font-semibold text-[#059669]">
              {copied ? tr(lang, 'Đã sao chép!', 'Copied!') : ''}
            </p>
            <div className="mt-3 flex items-center justify-center gap-2 text-sm text-[#64748B]">
              <Loader2 className="h-4 w-4 animate-spin text-[#10B981]" />
              {tr(lang, 'Đang chờ người chơi thứ hai...', 'Waiting for the second player...')}
            </div>
          </div>
        ) : (
          <div className="mt-6 flex items-center justify-center gap-2 text-sm font-semibold text-[#64748B]">
            <Loader2 className="h-4 w-4 animate-spin text-[#10B981]" />
            {tr(lang, 'Đang vào phòng...', 'Entering the room...')}
          </div>
        )}

        {error && (
          <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { Bug, Copy, ExternalLink, GraduationCap, Info, X } from 'lucide-react';
import { tr } from '../data/i18n';

const REPO_URL = 'https://github.com/5yf8sygp5-prog/hoc-hsk';

function Modal({ title, icon: Icon, onClose, lang, children }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-[16px] border border-[#E2E8F0] bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ECFDF5] text-[#10B981]">
              <Icon className="h-[18px] w-[18px]" />
            </span>
            <h3 className="text-lg font-extrabold text-[#1E293B]">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tr(lang, 'Đóng', 'Close')}
            className="rounded-lg p-1 text-[#94A3B8] transition hover:bg-[#F1F5F9] hover:text-[#1E293B]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-4 text-sm leading-relaxed text-[#475569]">{children}</div>
      </div>
    </div>
  );
}

export default function Footer({ lang = 'vi' }) {
  const [open, setOpen] = useState(null); // 'about' | 'guide' | 'feedback'
  const [kind, setKind] = useState('bug');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const close = () => {
    setOpen(null);
    setCopied(false);
  };

  const feedbackBody = `[${kind === 'bug' ? 'Bug' : 'Idea'}] ${message}\n\n— HSK Arena (${navigator.userAgent})`;
  const issueUrl = `${REPO_URL}/issues/new?title=${encodeURIComponent(
    `${kind === 'bug' ? '🐞' : '💡'} ${message.slice(0, 60) || 'Feedback'}`
  )}&body=${encodeURIComponent(feedbackBody)}`;

  const copyFeedback = async () => {
    try {
      await navigator.clipboard.writeText(feedbackBody);
      setCopied(true);
    } catch {
      // ignore
    }
  };

  const linkBtn =
    'text-xs font-semibold text-[#64748B] underline-offset-2 transition hover:text-[#059669] hover:underline';

  return (
    <footer className="mt-10 border-t border-[#E2E8F0] pt-5 text-center text-xs text-[#94A3B8]">
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5">
        <button type="button" className={linkBtn} onClick={() => setOpen('about')}>
          {tr(lang, 'Giới thiệu', 'About')}
        </button>
        <button type="button" className={linkBtn} onClick={() => setOpen('guide')}>
          {tr(lang, 'Hướng dẫn học hiệu quả', 'Study Tips')}
        </button>
        <button type="button" className={linkBtn} onClick={() => setOpen('feedback')}>
          {tr(lang, 'Góp ý / Báo lỗi', 'Feedback / Report a bug')}
        </button>
      </div>
      <p className="mt-2">
        © {new Date().getFullYear()} HSK Arena ·{' '}
        {tr(lang, 'Học HSK 1 vui, nhớ lâu', 'Learn HSK 1 the fun way')}
      </p>

      {open === 'about' && (
        <Modal title={tr(lang, 'Giới thiệu', 'About')} icon={Info} onClose={close} lang={lang}>
          <p>
            {tr(
              lang,
              'HSK Arena giúp bạn học trọn bộ 150 từ vựng HSK 1 qua lộ trình 15 ngày, bảng Pinyin tương tác, Shadowing luyện nghe – nói và các trận đấu trí 3D cùng Power of Four. Ứng dụng miễn phí, cài được lên điện thoại như một app thật.',
              'HSK Arena helps you master all 150 HSK 1 words with a 15-day roadmap, an interactive Pinyin chart, Shadowing practice and 3D quiz battles with the Power of Four. It is free and installable on your phone like a real app.'
            )}
          </p>
          <p className="mt-3">
            {tr(
              lang,
              'Mã nguồn mở trên GitHub — rất vui nếu bạn gửi góp ý!',
              'Open source on GitHub — feedback is always welcome!'
            )}{' '}
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#059669] hover:underline"
            >
              GitHub <ExternalLink className="h-3 w-3" />
            </a>
          </p>
        </Modal>
      )}

      {open === 'guide' && (
        <Modal
          title={tr(lang, 'Hướng dẫn học hiệu quả', 'Study Tips')}
          icon={GraduationCap}
          onClose={close}
          lang={lang}
        >
          <ol className="list-decimal space-y-2 pl-5 text-left marker:font-bold marker:text-[#10B981]">
            <li>
              {tr(
                lang,
                'Bắt đầu với Bảng Pinyin: nghe và nhắc lại 21 thanh mẫu, 36 vận mẫu và 4 thanh điệu trước khi học từ.',
                'Start with the Pinyin Chart: listen and repeat the 21 initials, 36 finals and 4 tones before learning words.'
              )}
            </li>
            <li>
              {tr(
                lang,
                'Mỗi ngày học 10 từ theo Lộ trình, rồi ôn bằng Flashcard và Nối từ.',
                'Learn 10 words a day with the Roadmap, then review with Flashcards and Word Match.'
              )}
            </li>
            <li>
              {tr(
                lang,
                'Đánh dấu ★ những từ khó và quay lại ôn ở mục ★ Mục của tôi mỗi cuối tuần.',
                'Star ★ tricky words and revisit them in ★ My Stars every weekend.'
              )}
            </li>
            <li>
              {tr(
                lang,
                'Luyện Shadowing 5–10 phút mỗi ngày: nghe một câu, đọc nhại ngay, rồi ghi âm để so sánh.',
                'Practice Shadowing 5–10 minutes daily: hear a sentence, repeat it right away, then record to compare.'
              )}
            </li>
            <li>
              {tr(
                lang,
                'Thử sức ở Thi đấu 3D để nhớ từ nhanh hơn — nhớ lâu gấp đôi khi vừa chơi vừa học!',
                'Test yourself in the 3D Arena — you remember words much longer when you play!'
              )}
            </li>
          </ol>
        </Modal>
      )}

      {open === 'feedback' && (
        <Modal
          title={tr(lang, 'Góp ý / Báo lỗi', 'Feedback / Report a bug')}
          icon={Bug}
          onClose={close}
          lang={lang}
        >
          <div className="flex gap-2">
            {[
              ['bug', tr(lang, '🐞 Báo lỗi', '🐞 Bug')],
              ['idea', tr(lang, '💡 Góp ý', '💡 Idea')],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setKind(id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  kind === id
                    ? 'bg-[#10B981] text-white'
                    : 'border border-[#E2E8F0] bg-white text-[#475569] hover:border-[#10B981]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
            placeholder={tr(
              lang,
              'Mô tả vấn đề hoặc ý tưởng của bạn...',
              'Describe the issue or your idea...'
            )}
            className="mt-3 w-full rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-sm text-[#1E293B] outline-none focus:border-[#10B981]"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href={message.trim() ? issueUrl : undefined}
              target="_blank"
              rel="noreferrer"
              aria-disabled={!message.trim()}
              className={`inline-flex items-center gap-1.5 rounded-[10px] px-4 py-2 text-sm font-bold text-white transition ${
                message.trim() ? 'bg-[#10B981] hover:bg-[#059669]' : 'pointer-events-none bg-[#CBD5E1]'
              }`}
            >
              <ExternalLink className="h-4 w-4" />
              {tr(lang, 'Gửi qua GitHub', 'Send via GitHub')}
            </a>
            <button
              type="button"
              disabled={!message.trim()}
              onClick={copyFeedback}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-bold text-[#334155] transition hover:border-[#10B981] disabled:opacity-50"
            >
              <Copy className="h-4 w-4" />
              {copied ? tr(lang, 'Đã sao chép!', 'Copied!') : tr(lang, 'Sao chép nội dung', 'Copy text')}
            </button>
          </div>
          <p className="mt-2 text-[11px] text-[#94A3B8]">
            {tr(
              lang,
              'Không có tài khoản GitHub? Bấm “Sao chép nội dung” rồi gửi cho người chia sẻ app qua Zalo/Messenger.',
              'No GitHub account? Tap “Copy text” and send it to whoever shared the app via chat.'
            )}
          </p>
        </Modal>
      )}
    </footer>
  );
}

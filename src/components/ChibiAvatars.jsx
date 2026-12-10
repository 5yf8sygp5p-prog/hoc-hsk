import React from 'react';

const CHARACTER_MEDIA = {
  swordsman: {
    src: '/characters/blossom.png',
    alt: 'Blossom',
    bg: 'bg-pink-50',
  },
  archer: {
    src: '/characters/bubbles.png',
    alt: 'Bubbles',
    bg: 'bg-sky-50',
  },
  mage: {
    src: '/characters/bliss.png',
    alt: 'Bliss',
    bg: 'bg-purple-50',
  },
  monk: {
    src: '/characters/buttercup.png',
    alt: 'Buttercup',
    bg: 'bg-emerald-50',
  },
};

const SKIN_RING_STYLES = {
  classic: '',
  hanfu:
    'ring-[2.5px] ring-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.35)]',
  starlight:
    'ring-[2.5px] ring-amber-300 shadow-[0_0_14px_rgba(251,191,36,0.45)]',
  champion:
    'ring-[2.5px] ring-purple-500 shadow-[0_0_16px_rgba(168,85,247,0.45),0_0_8px_rgba(245,158,11,0.45)]',
};

function SkinAccessoryOverlay({ skinId }) {
  if (skinId === 'hanfu') {
    // Red-gold Chinese hairpin / tiara ornament + warm gold rim detail
    return (
      <svg
        viewBox="0 0 100 100"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        {/* Subtle warm gold inner rim */}
        <circle
          cx="50"
          cy="50"
          r="48.5"
          fill="none"
          stroke="#F59E0B"
          strokeWidth="1.8"
          strokeDasharray="6 3"
          opacity="0.7"
        />
        {/* Hairpin horizontal gold rod */}
        <g transform="translate(0, -4)">
          <line
            x1="22"
            y1="14"
            x2="78"
            y2="14"
            stroke="#D97706"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <line
            x1="24"
            y1="13.2"
            x2="76"
            y2="13.2"
            stroke="#FDE68A"
            strokeWidth="1"
            strokeLinecap="round"
          />
          {/* Left & Right dangling red tassels */}
          <line x1="25" y1="15" x2="22" y2="26" stroke="#DC2626" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="25" cy="14" r="2.6" fill="#FBBF24" stroke="#B45309" strokeWidth="0.9" />
          <circle cx="22" cy="27" r="2.2" fill="#EF4444" />

          <line x1="75" y1="15" x2="78" y2="26" stroke="#DC2626" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="75" cy="14" r="2.6" fill="#FBBF24" stroke="#B45309" strokeWidth="0.9" />
          <circle cx="78" cy="27" r="2.2" fill="#EF4444" />

          {/* Center golden phoenix hairpin crown */}
          <path
            d="M35 16 Q42 4 50 3 Q58 4 65 16 Q57 13 50 15 Q43 13 35 16 Z"
            fill="#F59E0B"
            stroke="#B45309"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Floral gold petals */}
          <circle cx="42" cy="11" r="2.5" fill="#FDE68A" stroke="#D97706" strokeWidth="0.8" />
          <circle cx="58" cy="11" r="2.5" fill="#FDE68A" stroke="#D97706" strokeWidth="0.8" />
          {/* Center ruby jewel */}
          <ellipse cx="50" cy="10.5" rx="4" ry="4.5" fill="#DC2626" stroke="#FDE68A" strokeWidth="1.2" />
          <circle cx="48.8" cy="9" r="1.2" fill="#FCA5A5" />
        </g>
      </svg>
    );
  }

  if (skinId === 'starlight') {
    // Sparkling golden star crown + twinkling stars around rim
    return (
      <svg
        viewBox="0 0 100 100"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        {/* Top sparkling star crown */}
        <g transform="translate(0, -6)">
          <path
            d="M32 18 L36 6 L44 13 L50 2 L56 13 L64 6 L68 18 Z"
            fill="#FBBF24"
            stroke="#D97706"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M34 16.5 L66 16.5"
            stroke="#FEF3C7"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          {/* Crown gems */}
          <circle cx="50" cy="12" r="2.4" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="0.8" />
          <circle cx="39" cy="14" r="1.6" fill="#FEF08A" />
          <circle cx="61" cy="14" r="1.6" fill="#FEF08A" />
          {/* Top star tip */}
          <path
            d="M50 -3 L51.5 0.5 L55 2 L51.5 3.5 L50 7 L48.5 3.5 L45 2 L48.5 0.5 Z"
            fill="#FEF08A"
            stroke="#F59E0B"
            strokeWidth="0.6"
          />
        </g>

        {/* Twinkling stars around the rim */}
        <path
          d="M11 24 L12.8 28.2 L17 30 L12.8 31.8 L11 36 L9.2 31.8 L5 30 L9.2 28.2 Z"
          fill="#FDE047"
          stroke="#F59E0B"
          strokeWidth="0.7"
        />
        <path
          d="M89 22 L90.6 25.8 L94.5 27.5 L90.6 29.2 L89 33 L87.4 29.2 L83.5 27.5 L87.4 25.8 Z"
          fill="#FDE047"
          stroke="#F59E0B"
          strokeWidth="0.7"
        />
        <path
          d="M14 73 L15.2 75.8 L18 77 L15.2 78.2 L14 81 L12.8 78.2 L10 77 L12.8 75.8 Z"
          fill="#FEF08A"
          stroke="#F59E0B"
          strokeWidth="0.6"
        />
        <path
          d="M86 72 L87.5 75.5 L91 77 L87.5 78.5 L86 82 L84.5 78.5 L81 77 L84.5 75.5 Z"
          fill="#38BDF8"
          stroke="#FFFFFF"
          strokeWidth="0.6"
        />
        <circle cx="22" cy="14" r="1.8" fill="#FEF08A" />
        <circle cx="79" cy="14" r="1.8" fill="#FEF08A" />
      </svg>
    );
  }

  if (skinId === 'champion') {
    // Imperial golden scholar crown (Mũ Trạng Nguyên) + radiant gold/purple glow
    return (
      <svg
        viewBox="0 0 100 100"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        {/* Radiant inner gold ring */}
        <circle
          cx="50"
          cy="50"
          r="48"
          fill="none"
          stroke="#FBBF24"
          strokeWidth="2"
          opacity="0.85"
        />
        {/* Mũ Trạng Nguyên at top */}
        <g transform="translate(0, -8)">
          {/* Left & Right iconic wing flaps (cánh chuồn) */}
          <path
            d="M32 18 C20 16, 12 11, 13 6 C14 2, 24 6, 33 13 Z"
            fill="#7C3AED"
            stroke="#FBBF24"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M68 18 C80 16, 88 11, 87 6 C86 2, 76 6, 67 13 Z"
            fill="#7C3AED"
            stroke="#FBBF24"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Wing gold filigree lines */}
          <path d="M18 9 Q24 10 30 14" fill="none" stroke="#FDE68A" strokeWidth="1" strokeLinecap="round" />
          <path d="M82 9 Q76 10 70 14" fill="none" stroke="#FDE68A" strokeWidth="1" strokeLinecap="round" />

          {/* Main imperial cap dome */}
          <path
            d="M33 20 L35 6 Q50 0 65 6 L67 20 Z"
            fill="#DC2626"
            stroke="#F59E0B"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Upper crown tier */}
          <path
            d="M39 7 Q50 -2 61 7 L59 12 Q50 8 41 12 Z"
            fill="#5B21B6"
            stroke="#FBBF24"
            strokeWidth="1.3"
          />
          {/* Golden headband */}
          <rect
            x="32"
            y="16"
            width="36"
            height="4.5"
            rx="2"
            fill="#FBBF24"
            stroke="#B45309"
            strokeWidth="1"
          />
          {/* Central imperial jade/gold emblem */}
          <circle cx="50" cy="13.5" r="4.2" fill="#FDE047" stroke="#B45309" strokeWidth="1.1" />
          <circle cx="50" cy="13.5" r="2" fill="#DC2626" />
        </g>

        {/* Radiant corner sparkles */}
        <path
          d="M12 78 L13.5 81.5 L17 83 L13.5 84.5 L12 88 L10.5 84.5 L7 83 L10.5 81.5 Z"
          fill="#FDE047"
          stroke="#A855F7"
          strokeWidth="0.6"
        />
        <path
          d="M88 78 L89.5 81.5 L93 83 L89.5 84.5 L88 88 L86.5 84.5 L83 83 L86.5 81.5 Z"
          fill="#FDE047"
          stroke="#A855F7"
          strokeWidth="0.6"
        />
      </svg>
    );
  }

  return null;
}

export function ChibiAvatar({
  classId,
  size = 80,
  skinId = 'classic',
  className = '',
}) {
  const info = CHARACTER_MEDIA[classId] || CHARACTER_MEDIA.swordsman;
  const ringStyle = SKIN_RING_STYLES[skinId] || SKIN_RING_STYLES.classic;

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full ${ringStyle} ${className}`}
    >
      <div
        className={`flex h-full w-full items-center justify-center overflow-hidden rounded-full ${info.bg}`}
      >
        <img
          src={info.src}
          alt={info.alt}
          draggable={false}
          className="h-[94%] w-[94%] object-contain drop-shadow-[0_4px_6px_rgba(15,23,42,0.18)] select-none"
        />
      </div>

      {skinId && skinId !== 'classic' && (
        <SkinAccessoryOverlay skinId={skinId} />
      )}
    </div>
  );
}

export default ChibiAvatar;

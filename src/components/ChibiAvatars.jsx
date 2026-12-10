import React, { useId } from 'react';

const CHARACTER_MEDIA = {
  swordsman: {
    src: '/characters/blossom.png',
    alt: 'Blossom',
    bg: 'bg-pink-50',
    classicRing: 'ring-2 ring-pink-300 shadow-[0_0_10px_rgba(255,93,162,0.28)]',
    accent: '#FF5DA2',
    accentLight: '#FBCFE8',
    accentDeep: '#DB2777',
    glowRgba: 'rgba(255, 93, 162, 0.42)',
  },
  archer: {
    src: '/characters/bubbles.png',
    alt: 'Bubbles',
    bg: 'bg-sky-50',
    classicRing: 'ring-2 ring-sky-300 shadow-[0_0_10px_rgba(56,189,248,0.28)]',
    accent: '#38BDF8',
    accentLight: '#BAE6FD',
    accentDeep: '#0284C7',
    glowRgba: 'rgba(56, 189, 248, 0.42)',
  },
  mage: {
    src: '/characters/bliss.png',
    alt: 'Bliss',
    bg: 'bg-purple-50',
    classicRing: 'ring-2 ring-purple-300 shadow-[0_0_10px_rgba(168,85,247,0.28)]',
    accent: '#A855F7',
    accentLight: '#E9D5FF',
    accentDeep: '#7E22CE',
    glowRgba: 'rgba(168, 85, 247, 0.42)',
  },
  monk: {
    src: '/characters/buttercup.png',
    alt: 'Buttercup',
    bg: 'bg-emerald-50',
    classicRing: 'ring-2 ring-emerald-300 shadow-[0_0_10px_rgba(34,197,94,0.28)]',
    accent: '#22C55E',
    accentLight: '#BBF7D0',
    accentDeep: '#15803D',
    glowRgba: 'rgba(34, 197, 94, 0.42)',
  },
};

function getSkinFrameClass(skinId, info) {
  if (skinId === 'hanfu') {
    return 'ring-[2.5px] ring-amber-400 shadow-[0_0_12px_rgba(239,68,68,0.28),0_0_8px_rgba(245,158,11,0.38)]';
  }
  if (skinId === 'starlight') {
    return 'ring-[2.5px] ring-amber-300 shadow-[0_0_14px_rgba(250,204,21,0.42)]';
  }
  if (skinId === 'champion') {
    return 'ring-[2.5px] ring-amber-400 shadow-[0_0_16px_rgba(245,158,11,0.48),0_0_6px_rgba(254,240,138,0.65)]';
  }
  return info.classicRing;
}

function SkinFrameOrnament({ skinId, info, uid }) {
  if (skinId === 'hanfu') {
    const ringGradId = `hanfu-ring-${uid}`;
    const badgeGradId = `hanfu-badge-${uid}`;
    // Refined golden-crimson Chinese cloud border ring + small glowing corner sakura/lantern badge (bottom-right)
    return (
      <svg
        viewBox="0 0 100 100"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={ringGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FBBF24" />
            <stop offset="45%" stopColor="#EF4444" />
            <stop offset="80%" stopColor={info.accent} />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <radialGradient id={badgeGradId} cx="35%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#FEF3C7" />
            <stop offset="55%" stopColor="#EF4444" />
            <stop offset="100%" stopColor="#B91C1C" />
          </radialGradient>
        </defs>

        {/* Outer golden-crimson Chinese silk border ring */}
        <circle
          cx="50"
          cy="50"
          r="50.5"
          fill="none"
          stroke={`url(#${ringGradId})`}
          strokeWidth="2.4"
        />
        {/* Delicate dashed gold inner filigree */}
        <circle
          cx="50"
          cy="50"
          r="47.2"
          fill="none"
          stroke="#FDE68A"
          strokeWidth="1.1"
          strokeDasharray="5 4"
          opacity="0.88"
        />

        {/* Left & Right subtle Chinese cloud scroll accents along the outer rim */}
        <path
          d="M 1 42 C -3 45, -3 55, 1 58"
          fill="none"
          stroke="#F59E0B"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M 99 42 C 103 45, 103 55, 99 58"
          fill="none"
          stroke="#F59E0B"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="-1" cy="50" r="2.1" fill="#FDE68A" stroke="#DC2626" strokeWidth="0.9" />
        <circle cx="101" cy="50" r="2.1" fill="#FDE68A" stroke="#DC2626" strokeWidth="0.9" />

        {/* Small glowing corner sakura / lantern medallion badge at bottom-right */}
        <g transform="translate(82, 82)">
          <circle
            cx="0"
            cy="0"
            r="11.5"
            fill={`url(#${badgeGradId})`}
            stroke="#FDE68A"
            strokeWidth="1.6"
          />
          {/* 5-petal golden sakura blossom inside badge */}
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-4.2"
              rx="2.3"
              ry="3.6"
              fill="#FEF3C7"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="2.1" fill="#F59E0B" />
        </g>
      </svg>
    );
  }

  if (skinId === 'starlight') {
    const starGradId = `starlight-ring-${uid}`;
    // Dreamy glowing gradient ring + twinkling 4-point stars around the outer rim
    return (
      <svg
        viewBox="0 0 100 100"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={starGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={info.accent} />
            <stop offset="35%" stopColor="#FDE047" />
            <stop offset="70%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor={info.accent} />
          </linearGradient>
        </defs>

        {/* Outer dreamy starlight gradient halo */}
        <circle
          cx="50"
          cy="50"
          r="50.8"
          fill="none"
          stroke={`url(#${starGradId})`}
          strokeWidth="2.8"
        />
        <circle
          cx="50"
          cy="50"
          r="53.5"
          fill="none"
          stroke={info.accentLight}
          strokeWidth="1"
          strokeDasharray="2 5"
          opacity="0.75"
        />

        {/* Twinkling 4-point stars neatly placed outside the circle rim */}
        <path
          d="M 8 18 L 10 22.5 L 14.5 24.5 L 10 26.5 L 8 31 L 6 26.5 L 1.5 24.5 L 6 22.5 Z"
          fill="#FEF08A"
          stroke="#F59E0B"
          strokeWidth="0.7"
        />
        <path
          d="M 92 16 L 93.8 20 L 97.8 21.8 L 93.8 23.6 L 92 27.6 L 90.2 23.6 L 86.2 21.8 L 90.2 20 Z"
          fill="#FFFFFF"
          stroke={info.accent}
          strokeWidth="0.8"
        />
        <path
          d="M 10 74 L 11.4 77.2 L 14.6 78.6 L 11.4 80 L 10 83.2 L 8.6 80 L 5.4 78.6 L 8.6 77.2 Z"
          fill="#7DD3FC"
          stroke="#FFFFFF"
          strokeWidth="0.6"
        />
        <path
          d="M 88 73 L 90.2 78 L 95.2 80.2 L 90.2 82.4 L 88 87.4 L 85.8 82.4 L 80.8 80.2 L 85.8 78 Z"
          fill="#FDE047"
          stroke="#F59E0B"
          strokeWidth="0.75"
        />

        {/* Subtle outer sparkle dots */}
        <circle cx="24" cy="4" r="1.8" fill="#FEF08A" />
        <circle cx="77" cy="4" r="1.6" fill={info.accentLight} />
        <circle cx="98" cy="54" r="1.7" fill="#FEF08A" />
      </svg>
    );
  }

  if (skinId === 'champion') {
    const champRingId = `champion-ring-${uid}`;
    const champBadgeId = `champion-badge-${uid}`;
    // Radiant golden laurel/crown crest neatly framing the outer border + golden shimmer badge (bottom-right)
    return (
      <svg
        viewBox="0 0 100 100"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={champRingId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="35%" stopColor="#F59E0B" />
            <stop offset="68%" stopColor={info.accent} />
            <stop offset="100%" stopColor="#FBBF24" />
          </linearGradient>
          <radialGradient id={champBadgeId} cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#FEF9C3" />
            <stop offset="55%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </radialGradient>
        </defs>

        {/* Double radiant golden border */}
        <circle
          cx="50"
          cy="50"
          r="50.8"
          fill="none"
          stroke={`url(#${champRingId})`}
          strokeWidth="2.8"
        />
        <circle
          cx="50"
          cy="50"
          r="47.4"
          fill="none"
          stroke="#FEF08A"
          strokeWidth="1.1"
          opacity="0.9"
        />

        {/* Left & Right golden laurel arcs framing the outer rim */}
        <path
          d="M 8 78 A 48 48 0 0 1 6 24"
          fill="none"
          stroke="#FBBF24"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M 92 78 A 48 48 0 0 0 94 24"
          fill="none"
          stroke="#FBBF24"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Golden laurel leaf accents along left rim */}
        <ellipse cx="1.5" cy="36" rx="2.2" ry="4" transform="rotate(-24 1.5 36)" fill="#FDE047" stroke="#B45309" strokeWidth="0.6" />
        <ellipse cx="-1" cy="50" rx="2.2" ry="4.2" transform="rotate(-6 -1 50)" fill="#FBBF24" stroke="#B45309" strokeWidth="0.6" />
        <ellipse cx="1.5" cy="64" rx="2.2" ry="4" transform="rotate(18 1.5 64)" fill="#FDE047" stroke="#B45309" strokeWidth="0.6" />
        {/* Golden laurel leaf accents along right rim */}
        <ellipse cx="98.5" cy="36" rx="2.2" ry="4" transform="rotate(24 98.5 36)" fill="#FDE047" stroke="#B45309" strokeWidth="0.6" />
        <ellipse cx="101" cy="50" rx="2.2" ry="4.2" transform="rotate(6 101 50)" fill="#FBBF24" stroke="#B45309" strokeWidth="0.6" />
        <ellipse cx="98.5" cy="64" rx="2.2" ry="4" transform="rotate(-18 98.5 64)" fill="#FDE047" stroke="#B45309" strokeWidth="0.6" />

        {/* Subtle golden crown shimmer badge at bottom-right (never covers character's head!) */}
        <g transform="translate(83, 83)">
          <circle
            cx="0"
            cy="0"
            r="12"
            fill={`url(#${champBadgeId})`}
            stroke="#FEF9C3"
            strokeWidth="1.6"
          />
          <path
            d="M -5.8 3.6 L -6.8 -3.2 L -2.6 0.4 L 0 -4.8 L 2.6 0.4 L 6.8 -3.2 L 5.8 3.6 Z"
            fill="#FEF9C3"
            stroke="#92400E"
            strokeWidth="0.7"
            strokeLinejoin="round"
          />
          <circle cx="0" cy="1.2" r="1.2" fill={info.accentDeep} />
        </g>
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
  const uid = useId().replace(/:/g, '');
  const info = CHARACTER_MEDIA[classId] || CHARACTER_MEDIA.swordsman;
  const ringStyle = getSkinFrameClass(skinId, info);

  return (
    <div
      style={{
        width: size,
        height: size,
        ...(skinId === 'starlight'
          ? { boxShadow: `0 0 14px ${info.glowRgba}, 0 0 8px rgba(250, 204, 21, 0.42)` }
          : null),
      }}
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
        <SkinFrameOrnament skinId={skinId} info={info} uid={uid} />
      )}
    </div>
  );
}

export default ChibiAvatar;

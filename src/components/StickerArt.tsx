import { useState } from 'react';
import type { StickerItem } from '../game/stickers';

interface StickerArtProps {
  sticker: StickerItem;
  className?: string;
}

export function StickerArt({ sticker, className = 'w-16 h-16' }: StickerArtProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (sticker.imageSrc && !imgFailed) {
    return (
      <div
        className={`relative overflow-hidden rounded-2xl border-2 border-amber-300/60 bg-[#F3DFB8] shadow-md ${className}`}
      >
        <img
          src={sticker.imageSrc}
          alt={sticker.caption}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center rounded-2xl border-2 border-amber-300/50 bg-gradient-to-br from-[#F9EDD4] to-[#E9D1A1] shadow-md overflow-hidden ${className}`}
    >
      <CustomStickerSvg art={sticker.svgArt ?? 'khatam_seal'} accent={sticker.accent} />
    </div>
  );
}

function CustomStickerSvg({
  art,
  accent,
}: {
  art: NonNullable<StickerItem['svgArt']>;
  accent: string;
}) {
  switch (art) {
    case 'samovar':
      return (
        <svg viewBox="0 0 80 80" className="w-[88%] h-[88%]">
          <circle cx="40" cy="40" r="34" fill="#FEF3C7" stroke="#92400E" strokeWidth="2.5" />
          <path d="M27 62h26l-3-7H30l-3 7z" fill="#B45309" stroke="#451A03" strokeWidth="2" />
          <ellipse cx="40" cy="41" rx="16" ry="17" fill="#F59E0B" stroke="#451A03" strokeWidth="2.5" />
          <ellipse cx="35" cy="36" rx="5" ry="9" fill="#FDE68A" opacity="0.65" />
          <rect x="33" y="18" width="14" height="8" rx="3" fill="#D97706" stroke="#451A03" strokeWidth="2" />
          <path d="M24 35c-6 0-7 10 0 11M56 35c6 0 7 10 0 11" fill="none" stroke="#451A03" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M40 46h12v4h-4" fill="none" stroke="#451A03" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M36 14c0-4 4-4 4-8M44 14c0-4 4-4 4-7" fill="none" stroke="#0284C7" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'clap_star':
      return (
        <svg viewBox="0 0 80 80" className="w-[88%] h-[88%]">
          <polygon
            points="40,7 48,25 68,25 53,38 59,58 40,46 21,58 27,38 12,25 32,25"
            fill="#FBBF24"
            stroke="#78350F"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="40" cy="37" r="11" fill="#0F766E" stroke="#FEF3C7" strokeWidth="2" />
          <path d="M35 37l3.5 3.5L46 33" fill="none" stroke="#FEF3C7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'lucky_dice':
      return (
        <svg viewBox="0 0 80 80" className="w-[88%] h-[88%]">
          <rect x="12" y="24" width="28" height="28" rx="6" fill="#FFFBEB" stroke="#451A03" strokeWidth="2.5" transform="rotate(-10 26 38)" />
          <circle cx="20" cy="32" r="2.6" fill="#B91C1C" />
          <circle cx="32" cy="44" r="2.6" fill="#B91C1C" />
          <circle cx="26" cy="38" r="2.6" fill="#B91C1C" />
          <rect x="38" y="26" width="28" height="28" rx="6" fill="#FEF3C7" stroke="#451A03" strokeWidth="2.5" transform="rotate(12 52 40)" />
          <circle cx="47" cy="35" r="2.5" fill="#1E293B" />
          <circle cx="57" cy="37" r="2.5" fill="#1E293B" />
          <circle cx="45" cy="45" r="2.5" fill="#1E293B" />
          <circle cx="55" cy="47" r="2.5" fill="#1E293B" />
          <path d="M40 12l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#F59E0B" />
        </svg>
      );
    case 'mars_alarm':
      return (
        <svg viewBox="0 0 80 80" className="w-[88%] h-[88%]">
          <circle cx="40" cy="42" r="28" fill="#FEE2E2" stroke="#991B1B" strokeWidth="2.5" />
          <path d="M40 16c9 11 16 17 16 28a16 16 0 1 1-32 0c0-11 7-17 16-28z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.5" />
          <path d="M40 29c5 6 8 10 8 16a8 8 0 1 1-16 0c0-6 3-10 8-16z" fill="#FDE047" />
          <text x="40" y="51" textAnchor="middle" fill="#7F1D1D" fontSize="15" fontWeight="900">×2</text>
        </svg>
      );
    case 'thinking_cup':
      return (
        <svg viewBox="0 0 80 80" className="w-[88%] h-[88%]">
          <circle cx="40" cy="40" r="30" fill="#E0F2FE" stroke="#0369A1" strokeWidth="2.5" />
          <circle cx="40" cy="42" r="19" fill="#FEF08A" stroke="#78350F" strokeWidth="2.5" />
          <circle cx="33" cy="38" r="2.8" fill="#1E293B" />
          <circle cx="47" cy="36" r="2.8" fill="#1E293B" />
          <path d="M30 31l7 2M44 30l7-2" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M34 49c4-2 9-2 13 0" fill="none" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
          <text x="60" y="26" fontSize="18" fontWeight="900" fill="#0369A1">?</text>
        </svg>
      );
    case 'lets_go':
      return (
        <svg viewBox="0 0 80 80" className="w-[88%] h-[88%]">
          <circle cx="40" cy="40" r="30" fill="#DCFCE7" stroke="#15803D" strokeWidth="2.5" />
          <circle cx="40" cy="40" r="18" fill="#15803D" stroke="#FDE68A" strokeWidth="3" />
          <path d="M34 30l18 10-18 10V30z" fill="#FEF3C7" />
        </svg>
      );
    case 'evil_eye':
      return (
        <svg viewBox="0 0 80 80" className="w-[88%] h-[88%]">
          <circle cx="40" cy="40" r="31" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="2.5" />
          <circle cx="40" cy="40" r="21" fill="#F8FAFC" />
          <circle cx="40" cy="40" r="13" fill="#38BDF8" />
          <circle cx="40" cy="40" r="6.5" fill="#0F172A" />
          <circle cx="36.5" cy="36.5" r="2.5" fill="#FFFFFF" />
        </svg>
      );
    case 'oops_checker':
      return (
        <svg viewBox="0 0 80 80" className="w-[88%] h-[88%]">
          <circle cx="40" cy="40" r="30" fill="#FFEDD5" stroke="#C2410C" strokeWidth="2.5" />
          <ellipse cx="40" cy="48" rx="22" ry="12" fill="#9A3412" stroke="#431407" strokeWidth="2.5" />
          <ellipse cx="40" cy="43" rx="22" ry="12" fill="#EA580C" stroke="#431407" strokeWidth="2.5" />
          <path d="M22 26l10 8M58 26l-10 8M40 16v11" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'crown_hero':
      return (
        <svg viewBox="0 0 80 80" className="w-[88%] h-[88%]">
          <circle cx="40" cy="40" r="31" fill="#0F3D33" stroke="#D97706" strokeWidth="2.5" />
          <path d="M18 52l5-24 12 11 5-17 5 17 12-11 5 24H18z" fill="#FBBF24" stroke="#78350F" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="18" y="52" width="44" height="7" rx="3" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <circle cx="40" cy="44" r="3.5" fill="#0D9488" />
        </svg>
      );
    case 'golden_dice':
      return (
        <svg viewBox="0 0 80 80" className="w-[88%] h-[88%]">
          <circle cx="40" cy="40" r="31" fill="#1C1917" stroke="#F59E0B" strokeWidth="2.5" />
          <rect x="20" y="20" width="40" height="40" rx="8" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="2.5" />
          <circle cx="30" cy="30" r="3.2" fill="#292524" />
          <circle cx="50" cy="30" r="3.2" fill="#292524" />
          <circle cx="30" cy="40" r="3.2" fill="#292524" />
          <circle cx="50" cy="40" r="3.2" fill="#292524" />
          <circle cx="30" cy="50" r="3.2" fill="#292524" />
          <circle cx="50" cy="50" r="3.2" fill="#292524" />
        </svg>
      );
    case 'khatam_seal':
      return (
        <svg viewBox="0 0 80 80" className="w-[88%] h-[88%]">
          <rect x="18" y="18" width="44" height="44" fill="#0F766E" stroke="#FDE68A" strokeWidth="2.5" />
          <rect x="18" y="18" width="44" height="44" fill="#D97706" stroke="#FEF3C7" strokeWidth="2.5" transform="rotate(45 40 40)" />
          <circle cx="40" cy="40" r="14" fill="#0F3D33" stroke="#FDE68A" strokeWidth="2.5" />
          <circle cx="40" cy="40" r="6" fill="#FBBF24" />
        </svg>
      );
    case 'destiny_compass':
      return (
        <svg viewBox="0 0 80 80" className="w-[88%] h-[88%]">
          <circle cx="40" cy="40" r="30" fill="#2E1065" stroke="#C4B5FD" strokeWidth="2.5" />
          <polygon points="40,12 46,34 68,40 46,46 40,68 34,46 12,40 34,34" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1.8" />
          <circle cx="40" cy="40" r="6" fill="#FEF3C7" />
        </svg>
      );
    case 'lion_shield':
      return (
        <svg viewBox="0 0 80 80" className="w-[88%] h-[88%]">
          <path d="M40 10l24 9v21c0 16-10 25-24 31-14-6-24-15-24-31V19l24-9z" fill="#991B1B" stroke="#FDE68A" strokeWidth="2.5" />
          <path d="M40 20l14 6v13c0 9-6 15-14 19-8-4-14-10-14-19V26l14-6z" fill="#DC2626" stroke="#FBBF24" strokeWidth="2" />
          <circle cx="40" cy="39" r="7" fill="#FDE68A" />
        </svg>
      );
    case 'rose_salute':
    default:
      return (
        <svg viewBox="0 0 80 80" className="w-[88%] h-[88%]">
          <circle cx="40" cy="40" r="30" fill="#FCE7F3" stroke={accent} strokeWidth="2.5" />
          <circle cx="40" cy="36" r="14" fill="#E11D48" stroke="#881337" strokeWidth="2" />
          <circle cx="40" cy="36" r="7" fill="#FB7185" />
          <path d="M40 50v14M40 56c-6 0-10-3-12-7M40 58c6 0 10-3 12-7" fill="none" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
  }
}

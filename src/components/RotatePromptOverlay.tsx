import { Maximize2, Smartphone } from 'lucide-react';
import type { TranslationDict } from '../game/i18n';

interface RotatePromptOverlayProps {
  t: TranslationDict;
  onEnterFullscreenLandscape: () => void;
  onDismiss: () => void;
  isIos?: boolean;
  onOpenIphoneGuide?: () => void;
}

export function RotatePromptOverlay({
  t,
  onEnterFullscreenLandscape,
  onDismiss,
  isIos = false,
  onOpenIphoneGuide,
}: RotatePromptOverlayProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090C11]/92 backdrop-blur-md p-5"
      role="dialog"
      aria-modal="true"
      aria-label={t.rotateTitle}
    >
      <div className="w-full max-w-sm rounded-3xl bg-gradient-to-b from-[#1E140E] to-[#110C09] border-2 border-amber-400/50 shadow-[0_24px_64px_rgba(0,0,0,0.85)] p-6 flex flex-col items-center gap-4 text-center">
        {/* Animated Rotating Phone Illustration with Persepolis Gold Glow */}
        <div className="relative w-20 h-20 rounded-2xl bg-amber-500/12 border border-amber-400/35 flex items-center justify-center">
          <div className="animate-[spin_3.2s_ease-in-out_infinite] [animation-direction:alternate]">
            <Smartphone className="w-10 h-10 text-amber-300" />
          </div>
          <svg
            viewBox="0 0 64 64"
            className="absolute inset-0 w-full h-full pointer-events-none opacity-60"
            aria-hidden="true"
          >
            <path
              d="M49 17 A21 21 0 0 1 51 43"
              fill="none"
              stroke="#FBBF24"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <polygon points="51,45 46,39 55,40" fill="#FBBF24" />
          </svg>
        </div>

        <div className="flex flex-col gap-1.5">
          <h2 className="font-display text-2xl text-[#FFF8EB]">
            {t.rotateTitle}
          </h2>
          <p className="text-xs sm:text-sm text-amber-100/80 leading-relaxed">
            {t.rotateDesc}
          </p>
        </div>

        <div className="w-full flex flex-col gap-2.5 pt-1">
          {isIos && onOpenIphoneGuide ? (
            <button
              type="button"
              onClick={onOpenIphoneGuide}
              className="w-full min-h-[50px] px-4 rounded-xl bg-gradient-to-r from-[#D99126] via-[#EAB308] to-[#C87D1C] hover:brightness-110 active:scale-[0.98] text-[#1D1005] font-extrabold text-sm flex items-center justify-center gap-2 shadow-[0_8px_22px_rgba(217,145,38,0.35)] cursor-pointer"
            >
              <Maximize2 className="w-4 h-4 shrink-0" />
              <span>{t.iphoneFullscreenTitle}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onEnterFullscreenLandscape}
              className="w-full min-h-[50px] px-4 rounded-xl bg-gradient-to-r from-[#D99126] via-[#EAB308] to-[#C87D1C] hover:brightness-110 active:scale-[0.98] text-[#1D1005] font-extrabold text-sm flex items-center justify-center gap-2 shadow-[0_8px_22px_rgba(217,145,38,0.35)] cursor-pointer"
            >
              <Maximize2 className="w-4 h-4 shrink-0" />
              <span>{t.rotateFullscreenCta}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onDismiss}
            className="w-full min-h-[44px] px-4 rounded-xl bg-white/8 hover:bg-white/14 border border-amber-200/20 text-amber-100/85 font-semibold text-xs sm:text-sm cursor-pointer"
          >
            {t.continuePortrait}
          </button>
        </div>
      </div>
    </div>
  );
}

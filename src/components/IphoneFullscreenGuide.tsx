import { Check, MoreHorizontal, Plus, Share, Smartphone } from 'lucide-react';
import type { TranslationDict } from '../game/i18n';

interface IphoneFullscreenGuideProps {
  t: TranslationDict;
  onClose: () => void;
}

export function IphoneFullscreenGuide({ t, onClose }: IphoneFullscreenGuideProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.iphoneFullscreenTitle}
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-gradient-to-b from-[#1E140E] to-[#110C09] border-t-2 sm:border-2 border-amber-400/55 shadow-[0_24px_64px_rgba(0,0,0,0.88)] p-5 sm:p-6 flex flex-col gap-4 max-h-[92dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 rounded-full bg-amber-200/25 mx-auto sm:hidden" />

        <div className="flex flex-col items-center gap-2 text-center">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-400/45 flex items-center justify-center">
            <Smartphone className="w-7 h-7 text-amber-300" />
          </div>
          <h2 className="font-display text-2xl text-[#FFF8EB]">{t.iphoneFullscreenTitle}</h2>
          <p className="text-xs sm:text-sm text-amber-100/85 leading-relaxed">{t.iphoneFullscreenDesc}</p>
        </div>

        <ol className="space-y-2.5 text-sm text-amber-50/95 leading-relaxed list-none">
          <li className="flex items-start gap-2.5 rounded-xl bg-white/5 border border-amber-200/15 px-3.5 py-2.5">
            <Share className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <span>{t.iphoneStepShare}</span>
          </li>
          <li className="flex items-start gap-2.5 rounded-xl bg-white/5 border border-amber-200/15 px-3.5 py-2.5">
            <Plus className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <span>{t.iphoneStepAdd}</span>
          </li>
          <li className="flex items-start gap-2.5 rounded-xl bg-white/5 border border-amber-200/15 px-3.5 py-2.5">
            <Check className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
            <span>{t.iphoneStepOpen}</span>
          </li>
        </ol>

        <div className="flex items-start gap-2 rounded-xl bg-amber-500/10 border border-amber-300/25 px-3.5 py-2.5 text-xs text-amber-100/90 leading-relaxed">
          <MoreHorizontal className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
          <span>{t.iphoneChromeNote}</span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-[#D99126] via-[#EAB308] to-[#C87D1C] hover:brightness-110 active:scale-[0.98] text-[#1D1005] font-extrabold text-sm flex items-center justify-center gap-2 shadow-[0_8px_22px_rgba(217,145,38,0.35)] cursor-pointer"
        >
          <span>{t.iphoneDismiss}</span>
        </button>
      </div>
    </div>
  );
}

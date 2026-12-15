import { useState } from 'react';
import { X } from 'lucide-react';
import type { TranslationDict } from '../game/i18n';
import {
  QUICK_REACTIONS,
  STICKERS,
  STICKER_PACKS,
  type StickerPack,
} from '../game/stickers';
import { StickerArt } from './StickerArt';

interface StickerDrawerProps {
  t: TranslationDict;
  onSendQuick: (emoji: string, label: string) => void;
  onSendSticker: (stickerId: string, caption: string) => void;
  onClose: () => void;
}

export function StickerDrawer({
  t,
  onSendQuick,
  onSendSticker,
  onClose,
}: StickerDrawerProps) {
  const [activePack, setActivePack] = useState<StickerPack['id']>('teahouse');
  const packStickers = STICKERS.filter((s) => s.packId === activePack);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.reactionsTitle}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#10251F] border-t-2 sm:border-2 border-amber-400/35 shadow-[0_20px_50px_rgba(0,0,0,0.8)] p-4 sm:p-5 flex flex-col gap-3.5 max-h-[82dvh]"
      >
        <div className="w-10 h-1.5 rounded-full bg-amber-200/25 mx-auto sm:hidden" />

        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-[#FFF8EB]">
            {t.reactionsTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 text-amber-100 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Instant Quick Reactions Row */}
        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] font-semibold text-amber-200/70">
            {t.quickReactions}
          </span>
          <div className="grid grid-cols-3 gap-2">
            {QUICK_REACTIONS.map((item) => {
              const label = t.quickLabels[item.id] ?? item.label;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSendQuick(item.emoji, label);
                    onClose();
                  }}
                  className="min-h-[46px] px-2.5 py-2 rounded-xl bg-[#0A1A15] hover:bg-[#16362B] active:scale-95 border border-amber-200/15 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <span className="text-base leading-none shrink-0">{item.emoji}</span>
                  <span className="text-xs font-bold text-amber-100 whitespace-nowrap">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3 Sticker Pack Selector Tabs */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#091612] border border-amber-200/15">
          {STICKER_PACKS.map((pack) => (
            <button
              key={pack.id}
              type="button"
              onClick={() => setActivePack(pack.id)}
              className={`min-h-[40px] px-2 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activePack === pack.id
                  ? 'bg-amber-500 text-[#1F1006]'
                  : 'text-amber-100/75 hover:text-amber-100'
              }`}
            >
              {t.packTitles[pack.id] ?? pack.title}
            </button>
          ))}
        </div>

        {/* 6 Stickers in Active Pack */}
        <div className="grid grid-cols-3 gap-2.5 overflow-y-auto pb-1">
          {packStickers.map((sticker) => {
            const caption = t.stickerCaptions[sticker.id] ?? sticker.caption;
            return (
              <button
                key={sticker.id}
                type="button"
                onClick={() => {
                  onSendSticker(sticker.id, caption);
                  onClose();
                }}
                className="p-2 rounded-2xl bg-[#0A1A15] hover:bg-[#17392E] active:scale-95 border border-amber-300/20 flex flex-col items-center gap-1.5 transition-all cursor-pointer"
              >
                <StickerArt sticker={sticker} className="w-16 h-16 sm:w-20 sm:h-20" />
                <span className="text-[11px] font-bold text-amber-50 text-center leading-tight">
                  {caption}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

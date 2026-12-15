import { getStickerById } from '../game/stickers';
import type { PlayerColor, ReactionPayload } from '../game/types';
import { StickerArt } from './StickerArt';

interface ReactionOverlayProps {
  reactions: ReactionPayload[];
  perspective: PlayerColor;
}

export function ReactionOverlay({
  reactions,
  perspective,
}: ReactionOverlayProps) {
  if (reactions.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-40 pointer-events-none flex flex-col justify-between px-4 py-16 sm:py-20"
      aria-live="polite"
    >
      {/* Top Zone (Opponent Reactions) */}
      <div className="flex flex-col items-center gap-2">
        {reactions
          .filter((r) => r.sender !== perspective)
          .map((item) => (
            <ReactionBubble key={item.id} item={item} />
          ))}
      </div>

      {/* Bottom Zone (Self Reactions) */}
      <div className="flex flex-col items-center gap-2">
        {reactions
          .filter((r) => r.sender === perspective)
          .map((item) => (
            <ReactionBubble key={item.id} item={item} />
          ))}
      </div>
    </div>
  );
}

function ReactionBubble({ item }: { item: ReactionPayload }) {
  if (item.kind === 'sticker') {
    const sticker = getStickerById(item.stickerId);
    if (!sticker) return null;
    return (
      <div
        data-testid="active-sticker-popup"
        className="animate-sticker-pop flex flex-col items-center gap-1.5 bg-[#112720]/95 border-2 border-amber-300/70 rounded-3xl p-2.5 shadow-[0_14px_38px_rgba(0,0,0,0.75)]"
      >
        <StickerArt sticker={sticker} className="w-24 h-24 sm:w-28 sm:h-28" />
        <div className="px-3 py-0.5 rounded-lg bg-amber-500 text-[#1F1006] text-xs font-extrabold whitespace-nowrap">
          {item.text}
        </div>
        <span className="text-[10px] font-semibold text-amber-100/75">
          {item.senderName}
        </span>
      </div>
    );
  }

  return (
    <div
      data-testid="active-reaction-popup"
      className="animate-float-reaction flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#112720]/95 border border-amber-300/60 shadow-[0_10px_28px_rgba(0,0,0,0.65)]"
    >
      <span className="text-2xl leading-none">{item.emoji}</span>
      <div className="flex flex-col">
        <span className="text-sm font-extrabold text-amber-50 leading-tight">
          {item.text}
        </span>
        <span className="text-[10px] font-medium text-amber-200/70">
          {item.senderName}
        </span>
      </div>
    </div>
  );
}

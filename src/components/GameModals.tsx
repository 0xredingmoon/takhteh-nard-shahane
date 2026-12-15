import { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock,
  Flag,
  Globe,
  Home,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatNum, type Lang, type TranslationDict } from '../game/i18n';
import type { BoardTheme, MatchState, PlayerColor } from '../game/types';

export function DoubleOfferModal({
  lang,
  t,
  offererName,
  nextCubeValue,
  isWaiting,
  onAccept,
  onDrop,
}: {
  lang: Lang;
  t: TranslationDict;
  offererName: string;
  nextCubeValue: number;
  isWaiting: boolean;
  onAccept: () => void;
  onDrop: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.doubleOfferedTitle}
    >
      <div className="w-full max-w-sm rounded-3xl bg-[#1A120C] border-2 border-amber-400/55 shadow-[0_24px_60px_rgba(0,0,0,0.85)] p-6 flex flex-col items-center gap-4 text-center">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-300 to-amber-600 border-2 border-amber-100 text-[#1F1006] font-black text-3xl flex items-center justify-center tabular-nums shadow-lg">
          {formatNum(nextCubeValue, lang)}×
        </div>

        <h2 className="text-xl font-extrabold text-[#FFF8EB]">
          {t.doubleOfferedTitle}
        </h2>
        <p className="text-sm text-amber-100/80 leading-relaxed">
          {isWaiting
            ? t.waitingDoubleResp
            : t.doubleOfferedDesc(offererName, nextCubeValue)}
        </p>

        {!isWaiting && (
          <div className="w-full grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={onAccept}
              className="min-h-[48px] rounded-xl bg-amber-500 hover:bg-amber-400 text-[#1F1006] font-extrabold text-sm cursor-pointer"
            >
              {t.acceptDouble}
            </button>
            <button
              type="button"
              onClick={onDrop}
              className="min-h-[48px] rounded-xl bg-red-950/80 hover:bg-red-900 border border-red-400/40 text-red-100 font-bold text-sm cursor-pointer"
            >
              {t.dropDouble}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function PauseSettingsModal({
  lang,
  t,
  theme,
  muted,
  autoConfirm,
  turnTimeLimit,
  canRestart,
  canResign,
  onChangeTheme,
  onChangeLang,
  onToggleMute,
  onToggleAutoConfirm,
  onChangeTurnTimeLimit,
  onResume,
  onRestart,
  onResign,
  onBackToTitle,
}: {
  lang: Lang;
  t: TranslationDict;
  theme: BoardTheme;
  muted: boolean;
  autoConfirm: boolean;
  turnTimeLimit: number;
  canRestart: boolean;
  canResign: boolean;
  onChangeTheme: (th: BoardTheme) => void;
  onChangeLang: (l: Lang) => void;
  onToggleMute: () => void;
  onToggleAutoConfirm: () => void;
  onChangeTurnTimeLimit: (sec: number) => void;
  onResume: () => void;
  onRestart: () => void;
  onResign: () => void;
  onBackToTitle: () => void;
}) {
  const [showRules, setShowRules] = useState(false);

  const themes: Array<{ id: BoardTheme; label: string; swatch: string }> = [
    { id: 'cyrus', label: t.themeCyrus, swatch: '#9A5B25' },
    { id: 'emerald', label: t.themeEmerald, swatch: '#0F5132' },
    { id: 'marble', label: t.themeMarble, swatch: '#334155' },
  ];

  const timerOptions = [0, 30, 45];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.pauseTitle}
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#18110C] border-t-2 sm:border-2 border-amber-400/40 shadow-[0_24px_60px_rgba(0,0,0,0.88)] p-5 sm:p-6 flex flex-col gap-3.5 max-h-[92dvh] overflow-y-auto">
        <div className="w-10 h-1.5 rounded-full bg-amber-200/25 mx-auto sm:hidden" />

        <h2 className="text-lg font-extrabold text-[#FFF8EB]">{t.pauseTitle}</h2>

        {/* Board Theme */}
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-amber-100/75">
            {t.boardTheme}
          </span>
          <div className="grid grid-cols-3 gap-2">
            {themes.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTheme(item.id)}
                className={`min-h-[46px] px-2 py-2 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-colors cursor-pointer ${
                  theme === item.id
                    ? 'bg-amber-500/20 border-amber-400 text-amber-100'
                    : 'bg-[#0F0A07] border-amber-200/15 text-amber-100/70 hover:text-amber-100'
                }`}
              >
                <span
                  className="w-6 h-3 rounded-full border border-white/30"
                  style={{ backgroundColor: item.swatch }}
                />
                <span className="whitespace-nowrap">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Turn Clock Setting */}
        <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-[#0F0A07] border border-amber-200/15">
          <span className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-amber-50 whitespace-nowrap">
            <Clock className="w-4 h-4 text-amber-400 shrink-0" />
            {t.turnTimerLabel}
          </span>
          <div className="flex items-center gap-1">
            {timerOptions.map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => onChangeTurnTimeLimit(sec)}
                className={`min-h-[32px] px-2.5 rounded-lg text-xs font-bold tabular-nums cursor-pointer whitespace-nowrap ${
                  turnTimeLimit === sec
                    ? 'bg-amber-500 text-[#1F1006]'
                    : 'bg-white/5 text-amber-100/70 hover:text-amber-100'
                }`}
              >
                {sec === 0 ? t.timerOff : t.timerSec(sec)}
              </button>
            ))}
          </div>
        </div>

        {/* Toggles */}
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onToggleMute}
            className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#0F0A07] border border-amber-200/15 flex items-center justify-between text-sm font-semibold text-amber-50 cursor-pointer"
          >
            <span className="flex items-center gap-2">
              {muted ? (
                <VolumeX className="w-4 h-4 text-amber-300/60" />
              ) : (
                <Volume2 className="w-4 h-4 text-amber-400" />
              )}
              {t.soundEffects}
            </span>
            <span className="text-xs font-bold text-amber-300">
              {muted ? (lang === 'fa' ? 'خاموش' : 'Off') : lang === 'fa' ? 'روشن' : 'On'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleAutoConfirm}
            className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#0F0A07] border border-amber-200/15 flex items-center justify-between text-sm font-semibold text-amber-50 cursor-pointer"
          >
            <span>{t.autoConfirm}</span>
            <span className="text-xs font-bold text-amber-300">
              {autoConfirm
                ? lang === 'fa'
                  ? 'فعال'
                  : 'On'
                : lang === 'fa'
                  ? 'دستی'
                  : 'Manual'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onChangeLang(lang === 'fa' ? 'en' : 'fa')}
            className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#0F0A07] border border-amber-200/15 flex items-center justify-between text-sm font-semibold text-amber-50 cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-amber-400" />
              {t.languageLabel}
            </span>
            <span className="text-xs font-bold text-amber-300">
              {lang === 'fa' ? 'فارسی' : 'English'}
            </span>
          </button>
        </div>

        {/* Collapsible Rules Quick Guide */}
        <div className="rounded-xl bg-[#0F0A07] border border-amber-200/15 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowRules((v) => !v)}
            className="w-full min-h-[42px] px-3.5 flex items-center justify-between text-xs font-bold text-amber-200 cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-amber-400" />
              {t.rulesTitle}
            </span>
            {showRules ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
          {showRules && (
            <ul className="px-4 pb-3.5 space-y-1.5 text-xs text-amber-100/80 list-disc list-inside leading-relaxed">
              {t.rulesList.map((rule, idx) => (
                <li key={idx}>{rule}</li>
              ))}
            </ul>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2 pt-1">
          <button
            type="button"
            onClick={onResume}
            className="w-full min-h-[46px] rounded-xl bg-amber-500 hover:bg-amber-400 text-[#1F1006] font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>{t.resume}</span>
          </button>

          {canResign && (
            <button
              type="button"
              onClick={onResign}
              className="w-full min-h-[42px] rounded-xl bg-red-950/75 hover:bg-red-900/85 border border-red-400/35 text-red-100 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Flag className="w-4 h-4" />
              <span>{t.resignHand}</span>
            </button>
          )}

          <div className="grid grid-cols-2 gap-2">
            {canRestart && (
              <button
                type="button"
                onClick={onRestart}
                className="min-h-[44px] rounded-xl bg-[#241B14] hover:bg-[#31251B] border border-amber-300/20 text-amber-50 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t.restartMatch}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onBackToTitle}
              className={`min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 text-amber-100 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer ${
                canRestart ? '' : 'col-span-2'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>{t.backToTitle}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function OutcomeModal({
  lang,
  t,
  match,
  perspective,
  winnerName,
  opponentPips,
  waitingRematch,
  onPrimaryAction,
  onBackToTitle,
}: {
  lang: Lang;
  t: TranslationDict;
  match: MatchState;
  perspective: PlayerColor;
  winnerName: string;
  opponentPips: number;
  waitingRematch: boolean;
  onPrimaryAction: () => void;
  onBackToTitle: () => void;
}) {
  const result = match.lastRoundResult;
  if (!result) return null;

  const isMatchOver = result.matchOver;
  const userWon = result.winner === perspective;
  const winTypeLabel = result.byResign
    ? t.winByResign
    : result.byDrop
      ? t.winByDrop
      : result.winType === 'backgammon'
        ? t.winBackgammon
        : result.winType === 'gammon'
          ? t.winGammon
          : t.winNormal;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isMatchOver ? t.youWonMatch : t.roundWonTitle(winnerName)}
    >
      <div className="w-full max-w-sm rounded-3xl bg-[#18110C] border-2 border-amber-400/55 shadow-[0_24px_64px_rgba(0,0,0,0.88)] p-6 flex flex-col items-center gap-4 text-center">
        <div
          className={`w-16 h-16 rounded-2xl flex items-center justify-center border-2 ${
            userWon
              ? 'bg-amber-500/20 border-amber-400 text-amber-300'
              : 'bg-white/5 border-amber-200/25 text-amber-200/70'
          }`}
        >
          <Trophy className="w-8 h-8" />
        </div>

        <div className="flex flex-col gap-1">
          <h2 className="font-display text-3xl text-[#FFF8EB]">
            {isMatchOver
              ? userWon
                ? t.youWonMatch
                : t.youLostMatch
              : t.roundWonTitle(winnerName)}
          </h2>
          <p className="text-sm font-bold text-amber-300">{winTypeLabel}</p>
        </div>

        {/* 3 Clean Tabular Stat Tiles */}
        <div className="w-full grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-[#0F0A07] border border-amber-200/15 py-2.5 px-2">
            <div className="text-[10px] text-amber-100/60">{t.pointsEarned}</div>
            <div className="text-lg font-extrabold tabular-nums text-amber-300 mt-0.5">
              +{formatNum(result.pointsAwarded, lang)}
            </div>
          </div>
          <div className="rounded-xl bg-[#0F0A07] border border-amber-200/15 py-2.5 px-2">
            <div className="text-[10px] text-amber-100/60">{t.matchScore}</div>
            <div className="text-lg font-extrabold tabular-nums text-[#FFF8EB] mt-0.5">
              {formatNum(match.scores.white, lang)} -{' '}
              {formatNum(match.scores.black, lang)}
            </div>
          </div>
          <div className="rounded-xl bg-[#0F0A07] border border-amber-200/15 py-2.5 px-2">
            <div className="text-[10px] text-amber-100/60">{t.remainingPips}</div>
            <div className="text-lg font-extrabold tabular-nums text-amber-100 mt-0.5">
              {formatNum(opponentPips, lang)}
            </div>
          </div>
        </div>

        <div className="w-full flex flex-col gap-2 pt-1">
          <button
            type="button"
            data-start="true"
            disabled={waitingRematch}
            onClick={onPrimaryAction}
            className="w-full min-h-[50px] rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-[#1F1006] font-extrabold text-sm cursor-pointer"
          >
            {waitingRematch
              ? t.rematchRequested
              : isMatchOver
                ? t.playAgain
                : t.nextRound}
          </button>
          <button
            type="button"
            onClick={onBackToTitle}
            className="w-full min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 text-amber-100 font-semibold text-sm cursor-pointer"
          >
            {t.backToTitle}
          </button>
        </div>
      </div>
    </div>
  );
}

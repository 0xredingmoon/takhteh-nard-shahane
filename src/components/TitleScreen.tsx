import {
  Globe,
  Smartphone,
  Sparkles,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatNum, type Lang, type TranslationDict } from '../game/i18n';
import { TITLE_BG_IMAGE } from '../game/stickers';
import type { BotDifficulty } from '../game/types';
import { PWAInstallButton } from './PWAInstallButton';

interface TitleScreenProps {
  lang: Lang;
  t: TranslationDict;
  targetScore: number;
  difficulty: BotDifficulty;
  turnTimeLimit: number;
  muted: boolean;
  pendingRequestsCount: number;
  onChangeLang: (lang: Lang) => void;
  onToggleMute: () => void;
  onChangeTargetScore: (score: number) => void;
  onChangeDifficulty: (diff: BotDifficulty) => void;
  onChangeTurnTimeLimit: (sec: number) => void;
  onStartBot: () => void;
  onOpenFriends: () => void;
  onOpenOnline: () => void;
  onStartLocal: () => void;
}

export function TitleScreen({
  lang,
  t,
  targetScore,
  difficulty,
  turnTimeLimit,
  muted,
  pendingRequestsCount,
  onChangeLang,
  onToggleMute,
  onChangeTargetScore,
  onChangeDifficulty,
  onChangeTurnTimeLimit,
  onStartBot,
  onOpenFriends,
  onOpenOnline,
  onStartLocal,
}: TitleScreenProps) {
  const matchOptions = [1, 3, 5, 7];
  const diffOptions: Array<{ id: BotDifficulty; label: string }> = [
    { id: 'easy', label: t.diffEasy },
    { id: 'medium', label: t.diffMedium },
    { id: 'hard', label: t.diffHard },
  ];
  const timerOptions = [0, 30, 45];

  return (
    <div className="relative w-full h-full min-h-[100dvh] overflow-y-auto overflow-x-hidden flex flex-col justify-between bg-[#081511] text-[#F7F1E5]">
      {/* Illustrated Key-Art Backdrop */}
      <div
        className="fixed inset-0 bg-cover bg-center scale-[1.01]"
        style={{ backgroundImage: `url(${TITLE_BG_IMAGE})` }}
        aria-hidden="true"
      />

      {/* Directional contrast scrim */}
      <div
        className="fixed inset-0"
        style={{
          background:
            lang === 'fa'
              ? 'linear-gradient(255deg, rgba(14,10,7,0.95) 0%, rgba(12,16,14,0.88) 46%, rgba(10,16,14,0.50) 76%, rgba(8,14,12,0.32) 100%)'
              : 'linear-gradient(105deg, rgba(14,10,7,0.95) 0%, rgba(12,16,14,0.88) 46%, rgba(10,16,14,0.50) 76%, rgba(8,14,12,0.32) 100%)',
        }}
        aria-hidden="true"
      />
      <div
        className="fixed inset-0 bg-gradient-to-t from-[#0D0A08] via-transparent to-[#0D0A08]/65 sm:hidden"
        aria-hidden="true"
      />

      {/* Top Minimal Utility Controls */}
      <div className="relative z-20 flex items-center justify-end gap-2 px-4 pt-3.5 sm:px-8 sm:pt-6">
        <button
          type="button"
          onClick={() => onChangeLang(lang === 'fa' ? 'en' : 'fa')}
          aria-label={t.languageLabel}
          className="h-10 sm:h-11 px-3.5 rounded-xl bg-[#1A130D]/90 hover:bg-[#261B12] border border-amber-300/35 text-amber-100 text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Globe className="w-4 h-4 text-amber-400" />
          <span>{lang === 'fa' ? 'English' : 'فارسی'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={t.soundEffects}
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#1A130D]/90 hover:bg-[#261B12] border border-amber-300/35 text-amber-100 flex items-center justify-center transition-colors cursor-pointer"
        >
          {muted ? (
            <VolumeX className="w-5 h-5 text-amber-200/60" />
          ) : (
            <Volume2 className="w-5 h-5 text-amber-400" />
          )}
        </button>
      </div>

      {/* Main Content Anchored in Calm Negative Space */}
      <main className="relative z-10 flex-1 flex items-center px-5 sm:px-12 lg:px-16 py-2">
        <div className="w-full max-w-[440px] flex flex-col gap-4 sm:gap-5">
          {/* Persepolis Lotus Emblem + Title Lockup */}
          <div className="flex items-center gap-3.5">
            <svg
              viewBox="0 0 64 64"
              className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 drop-shadow-[0_6px_16px_rgba(0,0,0,0.65)]"
              aria-hidden="true"
            >
              <circle
                cx="32"
                cy="32"
                r="29"
                fill="#1D120B"
                stroke="#EAB308"
                strokeWidth="2.4"
              />
              <g fill="none" stroke="#FDE68A" strokeWidth="1.6" opacity="0.88">
                {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(
                  (deg) => (
                    <ellipse
                      key={deg}
                      cx="32"
                      cy="17"
                      rx="3.2"
                      ry="8.5"
                      transform={`rotate(${deg} 32 32)`}
                    />
                  )
                )}
              </g>
              <circle
                cx="32"
                cy="32"
                r="10"
                fill="#7C2D12"
                stroke="#FDE68A"
                strokeWidth="2"
              />
              <circle cx="32" cy="32" r="4" fill="#F59E0B" />
            </svg>

            <div>
              <h1 className="font-display text-4xl sm:text-5xl tracking-tight text-[#FFF8EB] leading-[1.08] drop-shadow-[0_3px_12px_rgba(0,0,0,0.8)]">
                {t.appTitle}
              </h1>
              <p className="text-xs sm:text-base text-amber-200/85 font-medium mt-0.5">
                {t.appSubtitle}
              </p>
            </div>
          </div>

          {/* Primary Menu Actions */}
          <div className="flex flex-col gap-2.5 p-3.5 sm:p-4 rounded-3xl bg-[#120A06]/78 backdrop-blur-md border border-amber-300/22 shadow-[0_20px_56px_rgba(0,0,0,0.65)]">
            <button
              type="button"
              data-start="true"
              onClick={onStartBot}
              className="w-full min-h-[54px] px-5 py-3 rounded-2xl bg-gradient-to-b from-[#E7A63B] via-[#D99126] to-[#B87417] hover:from-[#F0B44B] hover:to-[#C88220] active:scale-[0.985] text-[#1E1006] font-extrabold text-base sm:text-lg shadow-[0_10px_28px_rgba(217,145,38,0.38),inset_0_1px_0_rgba(255,244,210,0.65)] border border-amber-200/75 flex items-center justify-center gap-2.5 transition-all cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-5 h-5 shrink-0" />
              <span>{t.playVsBot}</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-testid="open-friends-btn"
                onClick={onOpenFriends}
                className="relative min-h-[50px] px-3 py-2.5 rounded-2xl bg-[#1A332A] hover:bg-[#224438] active:scale-[0.985] text-[#F9F3E6] font-bold text-xs sm:text-sm border border-amber-300/45 shadow-[0_8px_22px_rgba(0,0,0,0.42)] flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <UserPlus className="w-4 h-4 text-amber-300 shrink-0" />
                <span className="truncate">{t.friendsBtn}</span>
                {pendingRequestsCount > 0 && (
                  <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-red-500 text-white text-[11px] font-black flex items-center justify-center tabular-nums">
                    {formatNum(pendingRequestsCount, lang)}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenOnline}
                className="min-h-[50px] px-3 py-2.5 rounded-2xl bg-[#271B12] hover:bg-[#352418] active:scale-[0.985] text-[#F9F3E6] font-bold text-xs sm:text-sm border border-amber-300/35 shadow-[0_8px_22px_rgba(0,0,0,0.42)] flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Users className="w-4 h-4 text-amber-300 shrink-0" />
                <span className="truncate">{t.tabQuickRoom}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onStartLocal}
              className="w-full min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#16100C]/90 hover:bg-[#241A13] active:scale-[0.985] text-amber-100/90 font-semibold text-sm sm:text-base border border-amber-200/20 flex items-center justify-center gap-2.5 transition-all cursor-pointer whitespace-nowrap"
            >
              <Smartphone className="w-4 h-4 text-amber-300/80 shrink-0" />
              <span>{t.playLocal}</span>
            </button>

            <PWAInstallButton lang={lang} />
          </div>

          {/* Match Length, AI Difficulty & Turn Clock Selectors */}
          <div className="flex flex-col gap-2.5 pt-0.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-amber-100/80 whitespace-nowrap">
                {t.matchLength}
              </span>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#140F0B]/95 border border-amber-200/20">
                {matchOptions.map((pts) => (
                  <button
                    key={pts}
                    type="button"
                    onClick={() => onChangeTargetScore(pts)}
                    className={`min-h-[34px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                      targetScore === pts
                        ? 'bg-amber-500 text-[#1E1006]'
                        : 'text-amber-100/75 hover:text-amber-100'
                    }`}
                  >
                    {pts === 1 ? t.singleGame : formatNum(pts, lang)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-amber-100/80 whitespace-nowrap">
                {t.difficulty}
              </span>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#140F0B]/95 border border-amber-200/20">
                {diffOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeDifficulty(opt.id)}
                    className={`min-h-[34px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      difficulty === opt.id
                        ? 'bg-emerald-700 text-amber-50 border border-amber-300/35'
                        : 'text-amber-100/75 hover:text-amber-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-amber-100/80 whitespace-nowrap">
                {t.turnTimerLabel}
              </span>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#140F0B]/95 border border-amber-200/20">
                {timerOptions.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => onChangeTurnTimeLimit(sec)}
                    className={`min-h-[34px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                      turnTimeLimit === sec
                        ? 'bg-amber-600 text-[#FFF8EB] border border-amber-300/40'
                        : 'text-amber-100/75 hover:text-amber-100'
                    }`}
                  >
                    {sec === 0 ? t.timerOff : t.timerSec(sec)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Flat Bottom Safe-Margin Control Hint */}
      <footer className="relative z-10 px-5 pb-4 sm:pb-6 text-center sm:text-start sm:px-12 lg:px-16">
        <p className="text-xs text-amber-100/55">{t.footerHint}</p>
      </footer>
    </div>
  );
}

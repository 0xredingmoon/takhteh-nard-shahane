import React, { useEffect, useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import type { Lang } from '../game/i18n';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true
    );
  });
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const ua = window.navigator.userAgent;
    const iosDevice =
      /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIsIOS(iosDevice);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const promptInstall = async (): Promise<boolean> => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    canInstall: !isInstalled && (Boolean(deferredPrompt) || isIOS),
    hasNativePrompt: Boolean(deferredPrompt),
    isIOS,
    isInstalled,
    promptInstall,
  };
}

export function useOnlineStatus(): boolean {
  const [online, setOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return online;
}

export const PWAInstallButton: React.FC<{ lang: Lang }> = ({ lang }) => {
  const { canInstall, hasNativePrompt, isIOS, promptInstall } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (!canInstall) return null;

  const isEn = lang === 'en';

  const handleClick = async () => {
    if (hasNativePrompt) {
      await promptInstall();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="w-full py-2.5 px-3.5 rounded-xl bg-amber-500/12 hover:bg-amber-500/20 border border-amber-400/35 text-amber-200 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer"
      >
        <Download className="w-4 h-4 shrink-0 text-amber-300" />
        <span>
          {isEn
            ? 'Install Fullscreen App (Offline Ready)'
            : 'نصب نسخه تمام‌صفحه روی موبایل (آفلاین)'}
        </span>
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-amber-400/30 bg-[#1B100A] p-5 text-amber-50 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-base text-amber-200 flex items-center gap-2">
                <Share className="w-4 h-4 text-amber-400" />
                {isEn ? 'Install on iPhone / iPad' : 'نصب تمام‌صفحه در آیفون'}
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-amber-200/80"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ol className="space-y-2 text-xs leading-relaxed text-amber-100/85 list-decimal list-inside">
              <li>
                {isEn
                  ? 'Tap the Share button at the bottom of Safari.'
                  : 'دکمه اشتراک‌گذاری (Share) پایین مرورگر سافاری را بزنید.'}
              </li>
              <li>
                {isEn
                  ? 'Scroll down and tap "Add to Home Screen".'
                  : 'گزینه «Add to Home Screen» را انتخاب کنید.'}
              </li>
              <li>
                {isEn
                  ? 'Tap "Add" to launch Takhteh Nard fullscreen anytime.'
                  : 'روی «Add» بزنید تا بازی بدون نوار مرورگر و آفلاین اجرا شود.'}
              </li>
            </ol>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC<{ lang: Lang }> = ({ lang }) => {
  const online = useOnlineStatus();
  if (online) return null;

  return (
    <div className="fixed top-2 left-1/2 -translate-x-1/2 z-[90] px-3 py-1 rounded-full bg-amber-950/95 border border-amber-400/40 text-amber-200 text-[11px] font-bold flex items-center gap-1.5 shadow-lg pointer-events-none">
      <WifiOff className="w-3.5 h-3.5 text-amber-400" />
      <span>
        {lang === 'en' ? 'Offline Mode (vs Bot Ready)' : 'حالت آفلاین (بازی با ربات فعال)'}
      </span>
    </div>
  );
};

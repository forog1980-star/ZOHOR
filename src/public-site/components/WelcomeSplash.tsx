import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';

interface WelcomeSplashProps {
  imageAssetPath: string;
  siteName: string;
  persianTitle: string;
  shortDescription: string;
  onComplete: () => void;
}

export function WelcomeSplash({
  imageAssetPath,
  siteName,
  persianTitle,
  shortDescription,
  onComplete,
}: WelcomeSplashProps) {
  const [fadingOut, setFadingOut] = useState(false);

  const handleDismiss = () => {
    if (fadingOut) return;
    setFadingOut(true);
    window.setTimeout(() => {
      onComplete();
    }, 380);
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      handleDismiss();
    }, 3200);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      data-testid="public-welcome-splash"
      role="dialog"
      aria-modal="true"
      aria-label="خوشامدگویی به پایگاه علمی ZOHOR"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#1e1914] transition-opacity duration-400 ${
        fadingOut ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Existing workspace welcome splash asset (temporary asset preserved without fabrication) */}
      <img
        src={imageAssetPath}
        alt="مسجد مقدس جمکران — تصویر خوشامدگویی ZOHOR"
        className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(28, 22, 17, 0.58) 0%, rgba(28, 22, 17, 0.42) 45%, rgba(28, 22, 17, 0.84) 100%)',
        }}
      />

      <div className="relative z-10 mx-auto flex max-w-xl flex-col items-center px-6 text-center text-white">
        <span className="text-[12px] tracking-[0.28em] text-[#e8dccb]/90 uppercase">
          {siteName}
        </span>
        <h1 className="mt-3 text-[34px] font-semibold tracking-tight sm:text-[42px]">
          {persianTitle}
        </h1>
        <p className="mt-3 max-w-md text-[14px] leading-7 text-[#f3ece2]/90 sm:text-[15px]">
          {shortDescription}
        </p>

        <button
          type="button"
          onClick={handleDismiss}
          data-testid="welcome-splash-skip"
          className="mt-8 inline-flex h-11 items-center gap-2 rounded-lg border border-white/35 bg-white/12 px-6 text-[13.5px] font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/22 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <span>ورود به پایگاه علمی</span>
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
        </button>

        <p className="mt-4 text-[11px] text-[#e8dccb]/70">
          نمایش یک‌باره در هر نشست · تصویر موقت خوشامدگویی
        </p>
      </div>
    </div>
  );
}

'use client';

import { FC } from 'react';
import clsx from 'clsx';

export const BrandedLoader: FC<{
  fullScreen?: boolean;
}> = ({ fullScreen = false }) => {
  return (
    <div
      className={clsx(
        'flex flex-col items-center justify-center',
        fullScreen
          ? 'fixed inset-0 z-[999] bg-newBgColor'
          : 'flex-1 w-full py-[100px]'
      )}
    >
      {/* Logo with subtle pulse */}
      <div className="relative flex items-center justify-center">
        <div className="w-[44px] h-[44px] animate-brandPulse">
          <img
            src="/logo-icon.svg"
            alt="KwikSocial"
            width={44}
            height={44}
            className="relative z-10"
          />
        </div>
        {/* Glow ring */}
        <div className="absolute inset-0 rounded-[10px] animate-brandGlow border-2 border-btnPrimary opacity-30" />
      </div>

      {/* Thin animated progress bar */}
      <div className="mt-[24px] w-[120px] h-[2px] bg-newBgColorInner rounded-full overflow-hidden">
        <div className="h-full w-[35%] bg-btnPrimary rounded-full animate-progressSlide" />
      </div>
    </div>
  );
};

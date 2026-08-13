'use client';

import { BrandLogoIcon } from '@gitroom/frontend/components/ui/logo-icon.component';

export const Logo = () => {
  return (
    // w-full + centering matches how MenuItem centers its icon below, so the
    // logo lines up with the nav icons instead of sitting flush to one side.
    // The rounded-[var(--radius-md)] + overflow-hidden clips to the exact
    // same radius token the nav icons use, instead of relying on the SVG's
    // own internal rx (which lands at a slightly different value once
    // scaled up, e.g. 9px in a 44px viewBox stretched to 60px).
    <div className="w-full flex items-center justify-center mt-[8px]">
      {/* relative wrapper + glow ring reuse the same treatment as
          BrandedLoader (branded.loader.tsx), minus the icon pulse, so the
          sidebar logo gets the loader's soft glow without animating size. */}
      <div className="relative flex items-center justify-center w-[60px] h-[60px]">
        <BrandLogoIcon
          size={60}
          className="relative z-10 min-w-[60px] min-h-[60px] rounded-[var(--radius-md,12px)] overflow-hidden"
        />
        <div className="absolute inset-0 rounded-[var(--radius-md,12px)] animate-brandGlow border-2 border-btnPrimary opacity-30" />
      </div>
    </div>
  );
};

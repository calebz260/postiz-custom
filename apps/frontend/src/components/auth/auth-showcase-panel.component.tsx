'use client';

import { FC } from 'react';
import { BrandLogoIcon } from '@gitroom/frontend/components/ui/logo-icon.component';

// Right-side auth panel, shared by both /auth (sign up) and /auth/login —
// a single, uncluttered brand moment rather than a marketing feature dump.
// Navy fill (matches BrandLogoIcon's own bracket navy, #0B2545) with a
// centered logo lockup, so it reads as one deliberate, professional brand
// panel instead of competing with the pink accent used on the form side.
//
// This is a single flex-1 div sitting directly in the row (auth/layout.tsx),
// mirroring the left form column's own div exactly — same flex-1 sizing,
// same rounded-[12px] radius, no extra wrapper/padding around it — so the
// two columns come out identical in width, height, and corner treatment.
// `min-h-0` guards against a flex child's default min-size being its
// content size, which could otherwise force the row past the fixed
// `h-screen` height in auth/layout.tsx and cause page-level scrolling.
export const AuthShowcasePanel: FC = () => {
  return (
    <div className="hidden lg:flex relative flex-1 min-h-0 items-center justify-center overflow-hidden rounded-[12px] bg-[#0B2545]">
      {/* Soft ambient glow behind the mark — professional, not a hover
          effect, so it never competes with the toned-down cursor glow
          on the form side (see auth-cursor-glow.component.tsx). */}
      <div className="pointer-events-none absolute h-[360px] w-[360px] rounded-full bg-white/[0.05] blur-[100px]" />

      <div className="relative flex flex-col items-center gap-[16px]">
        <BrandLogoIcon size={88} />
        <div className="flex flex-col items-center gap-[6px] leading-tight">
          <span className="text-[30px] font-[700] tracking-tight text-white">
            KwikSocial
          </span>
          <span className="text-[13px] uppercase tracking-[0.2em] text-white/50">
            by Kwikoders
          </span>
        </div>
      </div>
    </div>
  );
};

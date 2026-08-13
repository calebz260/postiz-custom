'use client';

import { FC } from 'react';
import clsx from 'clsx';
import {
  InstagramIcon,
  XIcon,
  FacebookIcon,
} from '@gitroom/frontend/components/ui/icons';

// Decorative brand accent only — Postiz has no social-login for these
// providers, so these are intentionally non-interactive (no href, aria-hidden)
// rather than dead buttons that look like real sign-in options. Brand colors
// match the ones already used for these same icons in AuthShowcasePanel's
// platform marquee, so the two panels stay visually consistent.
const SOCIAL_ICONS = [
  { key: 'Instagram', Icon: InstagramIcon, brandColor: '#E1306C' },
  { key: 'X', Icon: XIcon, brandColor: '#000000' },
  { key: 'Facebook', Icon: FacebookIcon, brandColor: '#1877F2' },
] as const;

export const SocialIconRow: FC<{ className?: string }> = ({ className }) => (
  <div
    aria-hidden="true"
    className={clsx('flex items-center justify-center gap-[12px]', className)}
  >
    {SOCIAL_ICONS.map(({ key, Icon, brandColor }) => (
      <span
        key={key}
        tabIndex={-1}
        className="group relative flex h-[40px] w-[40px] items-center justify-center overflow-hidden rounded-full border border-newTableBorder bg-newBgColorInner text-textColor/60"
      >
        {/* Fill-up sweep from login-1's social buttons, retinted per icon's real brand color */}
        <span
          className="absolute inset-0 origin-bottom scale-y-0 transition-transform duration-500 ease-in-out group-hover:scale-y-100"
          style={{ background: brandColor }}
        />
        <Icon
          size={18}
          className="relative z-[1] transition-colors duration-500 ease-in-out group-hover:text-white"
        />
      </span>
    ))}
  </div>
);

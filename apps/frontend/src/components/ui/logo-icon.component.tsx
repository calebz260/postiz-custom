'use client';

import { FC, SVGProps } from 'react';

export type LogoIconProps = SVGProps<SVGSVGElement> & {
  size?: number;
  badgeFill?: string;
  bracketStroke?: string;
};

// Single source of truth for the KwikSocial </> badge icon.
// < and > sit in separate x-bands with the / between them (no overlap),
// so the icon always renders as </> — never an X/scissors shape.
export const BrandLogoIcon: FC<LogoIconProps> = ({
  size = 44,
  badgeFill = 'white',
  bracketStroke = '#0B2545',
  className,
  ...props
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 44 44"
    fill="none"
    className={className}
    {...props}
  >
    {/* White rounded-square badge */}
    <rect width="44" height="44" rx="9" fill={badgeFill} />
    {/* < left angle bracket */}
    <path
      d="M16 12L9 22L16 32"
      stroke={bracketStroke}
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* / forward slash */}
    <path
      d="M19 12L25 32"
      stroke={bracketStroke}
      strokeWidth="3"
      strokeLinecap="round"
    />
    {/* > right angle bracket */}
    <path
      d="M28 12L35 22L28 32"
      stroke={bracketStroke}
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

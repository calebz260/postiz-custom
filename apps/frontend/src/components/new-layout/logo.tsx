'use client';

export const Logo = () => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="44"
      height="44"
      viewBox="0 0 44 44"
      fill="none"
      className="mt-[8px] min-w-[44px] min-h-[44px]"
    >
      {/* White rounded-square badge */}
      <rect x="0.75" y="0.75" width="42.5" height="42.5" rx="10" fill="white" stroke="#0B2545" strokeWidth="1.5" />
      {/* < bracket: apex at left, opening at right */}
      <path
        d="M18 14L10 22L18 30"
        stroke="#0B2545"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* /> forward slash: top-left to bottom-right */}
      <line x1="18" y1="12" x2="24" y2="30" stroke="#0B2545" strokeWidth="3.5" strokeLinecap="round" />
      {/* > bracket: apex at right, opening at left */}
      <path
        d="M26 30L34 22L26 14"
        stroke="#0B2545"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
};

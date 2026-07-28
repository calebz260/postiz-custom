import React from 'react';

export const LogoTextComponent = () => {
  return (
    <svg
      width="208"
      height="52"
      viewBox="0 0 208 52"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* White rounded-square badge with navy </> icon */}
      <rect x="0" y="2" width="44" height="44" rx="10" fill="white" stroke="#0B2545" strokeWidth="1.5" />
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

      {/* GLOBAL wordmark */}
      <text
        x="58"
        y="26"
        fontFamily="'Helvetica Neue', Helvetica, Arial, sans-serif"
        fontSize="19"
        fontWeight="700"
        letterSpacing="5"
        fill="currentColor"
      >
        GLOBAL
      </text>

      {/* Kwik Koders tagline with dash */}
      <text
        x="58"
        y="42"
        fontFamily="'Helvetica Neue', Helvetica, Arial, sans-serif"
        fontSize="11"
        fontWeight="500"
        letterSpacing="3"
        fill="currentColor"
        opacity="0.7"
      >
        Kwik Koders —
      </text>
    </svg>
  );
};

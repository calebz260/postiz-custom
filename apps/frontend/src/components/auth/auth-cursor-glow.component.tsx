'use client';

import { FC, ReactNode, useCallback, useState } from 'react';
import clsx from 'clsx';

// Cursor-following blurred glow, ported from the login-1 21st.dev component's
// left-panel blob. Retinted from the original purple/blue/pink gradient to
// KwikSocial's single pink/magenta accent (--new-table-text-focused, the same
// token already used for the "20,000+" highlight in AuthShowcasePanel) so the
// auth pages read as one palette rather than introducing a new brand color.
// Toned down from the original ported version (was 420px @ 35%/100% opacity,
// which read as a jarring hover flash) — smaller, softer and capped below
// full opacity so it stays a subtle ambient cue on both login and signup.
export const AuthCursorGlow: FC<{ children: ReactNode; className?: string }> = ({
  children,
  className,
}) => {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [hovering, setHovering] = useState(false);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  }, []);

  return (
    <div
      className={clsx('relative overflow-hidden', className)}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
    >
      <div
        className={clsx(
          'pointer-events-none absolute h-[320px] w-[320px] rounded-full blur-3xl transition-opacity duration-300',
          hovering ? 'opacity-60' : 'opacity-0'
        )}
        style={{
          background:
            'radial-gradient(circle, color-mix(in srgb, var(--new-table-text-focused) 20%, transparent) 0%, transparent 70%)',
          transform: `translate(${pos.x - 160}px, ${pos.y - 160}px)`,
          transition: 'transform 0.1s ease-out',
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
};

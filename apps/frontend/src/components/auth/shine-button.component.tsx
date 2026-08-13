'use client';

import { ComponentProps, FC } from 'react';
import clsx from 'clsx';
import { Button } from '@gitroom/react/form/button';

// Thin wrapper around the shared Button — adds the diagonal shine-sweep hover
// overlay from login-1's submit button. Forwards every prop untouched so
// loading/disabled/type/onClick behave exactly as the plain Button would;
// only the auth submit buttons opt into this, the shared Button itself is
// unchanged for every other usage across the app.
export const ShineButton: FC<ComponentProps<typeof Button>> = ({
  className,
  children,
  ...props
}) => (
  <Button {...props} className={clsx('group/shine overflow-hidden', className)}>
    <span className="pointer-events-none absolute inset-0 flex h-full w-full justify-center [transform:skew(-13deg)_translateX(-100%)] group-hover/shine:duration-1000 group-hover/shine:[transform:skew(-13deg)_translateX(100%)]">
      <span className="relative h-full w-8 bg-white/25" />
    </span>
    {children}
  </Button>
);

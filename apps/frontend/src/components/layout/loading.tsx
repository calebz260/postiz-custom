'use client';

import { FC } from 'react';
import { BrandedLoader } from '@gitroom/frontend/components/layout/branded.loader';

const Spinner: FC<{
  type?: string;
  color?: string;
  width?: number;
  height?: number;
}> = ({ color = '#1B6FC9', width = 100, height = 100 }) => {
  const size = Math.min(width, height);
  const borderWidth = Math.max(2, Math.round(size / 8));

  return (
    <div
      style={{
        width: size,
        height: size,
        border: `${borderWidth}px solid transparent`,
        borderTopColor: color,
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }}
    />
  );
};

export { Spinner as default };

export const LoadingComponent: FC<{
  width?: number;
  height?: number;
}> = (props) => {
  // Callers that ask for an explicit (usually small, inline) size still get
  // the classic size-aware spinner — the full branded loader is only for
  // the default, full-area loading state most call sites use.
  if (props.width || props.height) {
    return <Spinner width={props.width} height={props.height} />;
  }
  return <BrandedLoader />;
};

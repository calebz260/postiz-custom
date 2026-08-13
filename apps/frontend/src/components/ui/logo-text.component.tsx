import React from 'react';
import { BrandLogoIcon } from '@gitroom/frontend/components/ui/logo-icon.component';

export const LogoTextComponent = () => {
  return (
    <div className="flex items-center gap-[10px]">
      <BrandLogoIcon size={33} />
      <span className="text-[22px] font-[700] leading-none">KwikSocial</span>
    </div>
  );
};

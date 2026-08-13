'use client';

import {
  DetailedHTMLProps,
  FC,
  InputHTMLAttributes,
  ReactNode,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { clsx } from 'clsx';
import { useFormContext, useWatch } from 'react-hook-form';
import { TranslatedLabel } from '../translation/translated-label';

export const Input: FC<
  DetailedHTMLProps<InputHTMLAttributes<HTMLInputElement>, HTMLInputElement> & {
    removeError?: boolean;
    error?: any;
    disableForm?: boolean;
    customUpdate?: () => void;
    label: string;
    name: string;
    icon?: ReactNode;
    translationKey?: string;
    translationParams?: Record<string, string | number>;
    // Opt-in only (default false) so every existing call site renders
    // pixel-identical to before. When true, adds a mouse-tracked top/bottom
    // glow line to the field box — ported from the login-1 21st.dev
    // component's AppInput for the auth pages' interactive treatment.
    glow?: boolean;
  }
> = (props) => {
  const {
    label,
    icon,
    removeError,
    customUpdate,
    className,
    disableForm,
    error,
    translationKey,
    translationParams,
    glow,
    ...rest
  } = props;
  const form = useFormContext();
  const err = useMemo(() => {
    if (error) return error;
    if (!form || !form.formState.errors[props?.name!]) return;
    return form?.formState?.errors?.[props?.name!]?.message! as string;
  }, [form?.formState?.errors?.[props?.name!]?.message, error]);
  const watch = customUpdate ? form?.watch(props.name) : null;
  useEffect(() => {
    if (customUpdate) {
      customUpdate();
    }
  }, [watch]);
  const [glowX, setGlowX] = useState(0);
  const [glowHover, setGlowHover] = useState(false);
  return (
    <div className="flex flex-col gap-[6px]">
      {!!label && (
        <div className={`text-[14px]`}>
          <TranslatedLabel
            label={label}
            translationKey={translationKey}
            translationParams={translationParams}
          />
        </div>
      )}
      <div
        className={clsx(
          'bg-newBgColorInner h-[42px] border-newTableBorder border rounded-[8px] text-textColor placeholder-textColor flex items-center justify-center',
          glow && 'relative overflow-hidden',
          className
        )}
        onMouseMove={(e) => {
          if (!glow) return;
          const rect = e.currentTarget.getBoundingClientRect();
          setGlowX(e.clientX - rect.left);
        }}
        onMouseEnter={() => glow && setGlowHover(true)}
        onMouseLeave={() => glow && setGlowHover(false)}
      >
        {icon && <div className="ps-[16px]">{icon}</div>}
        <input
          className={clsx(
            'h-full bg-transparent outline-none flex-1 text-[14px] text-textColor',
            icon ? 'pl-[8px] pe-[16px]' : 'px-[16px]'
          )}
          {...(disableForm ? {} : form.register(props.name))}
          {...rest}
        />
        {glow && glowHover && (
          <>
            <div
              className="absolute pointer-events-none top-0 left-0 right-0 h-[2px] z-10"
              style={{
                background: `radial-gradient(30px circle at ${glowX}px 0px, var(--new-table-text-focused) 0%, transparent 70%)`,
              }}
            />
            <div
              className="absolute pointer-events-none bottom-0 left-0 right-0 h-[2px] z-10"
              style={{
                background: `radial-gradient(30px circle at ${glowX}px 2px, var(--new-table-text-focused) 0%, transparent 70%)`,
              }}
            />
          </>
        )}
      </div>
      {!removeError && (
        <div className="text-red-400 text-[12px]">{err || <>&nbsp;</>}</div>
      )}
    </div>
  );
};

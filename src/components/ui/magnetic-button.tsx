'use client';

import * as React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { ArrowUpRight, ArrowRight, Check } from '@phosphor-icons/react/dist/ssr';

type IconKind = 'arrow-up-right' | 'arrow-right' | 'check' | 'none';

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  icon?: IconKind;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: 'button' | 'submit';
  fullWidth?: boolean;
  trailingSlot?: React.ReactNode;
}

const IconMap = {
  'arrow-up-right': ArrowUpRight,
  'arrow-right': ArrowRight,
  check: Check,
  none: null,
} as const;

export function MagneticButton({
  children,
  className,
  variant = 'primary',
  size = 'md',
  icon = 'arrow-up-right',
  href,
  onClick,
  disabled,
  type = 'button',
  fullWidth = false,
  trailingSlot,
}: MagneticButtonProps) {
  const ref = React.useRef<HTMLButtonElement | HTMLAnchorElement | null>(null);
  const [pos, setPos] = React.useState({ x: 0, y: 0 });
  const Icon = IconMap[icon];

  const handleMouseMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - (rect.left + rect.width / 2);
    const y = e.clientY - (rect.top + rect.height / 2);
    setPos({ x: x * 0.18, y: y * 0.18 });
  };

  const handleMouseLeave = () => setPos({ x: 0, y: 0 });

  const sizes = {
    sm: { pad: 'pl-5 pr-1.5 py-1.5', text: 'text-[13px]', iconBox: 'w-7 h-7', iconSize: 14, gap: 'gap-3' },
    md: { pad: 'pl-6 pr-1.5 py-1.5', text: 'text-[14.5px]', iconBox: 'w-9 h-9', iconSize: 16, gap: 'gap-3.5' },
    lg: { pad: 'pl-7 pr-2 py-2', text: 'text-[15px]', iconBox: 'w-11 h-11', iconSize: 18, gap: 'gap-4' },
  };
  const s = sizes[size];

  const variantStyles = {
    primary:
      'bg-[var(--primary)] text-white shadow-[0_1px_1px_rgba(31,201,160,0.20),0_8px_24px_rgba(31,201,160,0.32),0_20px_48px_rgba(31,201,160,0.18)] hover:shadow-[0_1px_1px_rgba(31,201,160,0.20),0_12px_32px_rgba(31,201,160,0.42),0_28px_60px_rgba(31,201,160,0.22)]',
    secondary:
      'bg-white text-[var(--foreground)] border border-[var(--border)] shadow-[0_1px_1px_rgba(10,10,10,0.04),0_2px_4px_rgba(10,10,10,0.04),0_8px_20px_rgba(10,10,10,0.06)] hover:border-[var(--muted-soft)] hover:shadow-[0_1px_1px_rgba(10,10,10,0.04),0_4px_8px_rgba(10,10,10,0.04),0_12px_28px_rgba(10,10,10,0.08)]',
    dark:
      'bg-[var(--foreground)] text-white shadow-[0_1px_1px_rgba(0,0,0,0.20),0_8px_20px_rgba(0,0,0,0.30),0_20px_48px_rgba(0,0,0,0.20)] hover:shadow-[0_1px_1px_rgba(0,0,0,0.20),0_12px_28px_rgba(0,0,0,0.36),0_28px_60px_rgba(0,0,0,0.24)]',
    ghost:
      'bg-transparent text-[var(--foreground)] border border-transparent hover:bg-white hover:border-[var(--border)] hover:shadow-[0_1px_1px_rgba(10,10,10,0.04),0_4px_12px_rgba(10,10,10,0.04)]',
  };

  const innerContent = (
    <>
      <span
        className={cn(
          'relative z-10 font-semibold tracking-[-0.01em] whitespace-nowrap',
          s.text
        )}
      >
        {children}
      </span>
      {trailingSlot ? (
        <span
          className={cn(
            'relative z-10 rounded-full flex items-center justify-center transition-transform duration-500',
            s.iconBox,
            variant === 'primary' && 'bg-white/20 text-white',
            variant === 'dark' && 'bg-white/15 text-white',
            variant === 'secondary' && 'bg-[var(--foreground)]/5 text-[var(--foreground)]',
            variant === 'ghost' && 'bg-[var(--foreground)]/5 text-[var(--foreground)]'
          )}
        >
          {trailingSlot}
        </span>
      ) : Icon ? (
        <span
          className={cn(
            'relative z-10 rounded-full flex items-center justify-center transition-all duration-500',
            s.iconBox,
            variant === 'primary' && 'bg-white/20 text-white group-hover:bg-white/30',
            variant === 'dark' && 'bg-white/15 text-white group-hover:bg-white/25',
            variant === 'secondary' && 'bg-[var(--foreground)]/5 text-[var(--foreground)] group-hover:bg-[var(--foreground)]/10',
            variant === 'ghost' && 'bg-[var(--foreground)]/5 text-[var(--foreground)] group-hover:bg-[var(--foreground)]/10'
          )}
        >
          <Icon size={s.iconSize} weight="bold" />
        </span>
      ) : null}
    </>
  );

  const commonProps = {
    onMouseMove: handleMouseMove,
    onMouseLeave: handleMouseLeave,
    style: { transform: `translate(${pos.x}px, ${pos.y}px)` },
    'data-magnetic': '',
  };

  const classNames = cn(
    'group relative inline-flex items-center rounded-full',
    s.pad,
    s.gap,
    variantStyles[variant],
    fullWidth && 'w-full justify-between',
    'transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]',
    'active:scale-[0.97]',
    disabled && 'opacity-50 cursor-not-allowed pointer-events-none',
    className
  );

  if (href) {
    return (
      <Link
        href={href}
        ref={(node) => { ref.current = node; }}
        className={classNames}
        {...commonProps}
      >
        {innerContent}
      </Link>
    );
  }

  return (
    <button
      ref={(node) => { ref.current = node; }}
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={classNames}
      {...commonProps}
    >
      {innerContent}
    </button>
  );
}

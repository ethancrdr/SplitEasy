'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

/**
 * Bezels — The "Double-Bezel" (Doppelrand) primitive.
 * Outer shell + inner core. Concentric radii.
 */
export function Bezel({
  children,
  className,
  innerClassName,
  radius = 'lg',
  shellPadding = 1.5,
  inset = false,
  tone = 'default',
  as: Component = 'div',
  ...props
}: {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  radius?: 'sm' | 'md' | 'lg' | 'xl' | 'pill' | 'full';
  shellPadding?: number;
  inset?: boolean;
  tone?: 'default' | 'mint' | 'coral' | 'ghost';
  as?: React.ElementType;
} & React.HTMLAttributes<HTMLElement>) {
  const outerRadius =
    radius === 'pill' ? 'rounded-full' :
    radius === 'full' ? 'rounded-[2.5rem]' :
    radius === 'sm' ? 'rounded-[14px]' :
    radius === 'md' ? 'rounded-[20px]' :
    radius === 'lg' ? 'rounded-[32px]' :
    'rounded-[44px]';

  const innerRadius =
    radius === 'pill' ? 'rounded-full' :
    radius === 'full' ? 'rounded-[2.25rem]' :
    radius === 'sm' ? 'rounded-[10px]' :
    radius === 'md' ? 'rounded-[16px]' :
    radius === 'lg' ? 'rounded-[28px]' :
    'rounded-[40px]';

  const toneStyles = {
    default: 'bg-white/40 dark:bg-white/[0.03] border-[var(--border)]/80',
    mint: 'bg-[var(--primary)]/[0.06] border-[var(--primary)]/15',
    coral: 'bg-[var(--destructive)]/[0.06] border-[var(--destructive)]/15',
    ghost: 'bg-transparent border-white/15',
  };

  return (
    <Component
      className={cn(
        outerRadius,
        'border',
        toneStyles[tone],
        inset && 'shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),inset_0_-1px_1px_rgba(10,10,10,0.04)]',
        !inset && 'shadow-float',
        className
      )}
      {...props}
    >
      <div
        className={cn(
          innerRadius,
          'bg-[var(--surface)]',
          shellPadding === 0 ? 'p-0' :
          shellPadding === 1 ? 'p-1' :
          shellPadding === 1.5 ? 'p-1.5' :
          shellPadding === 2 ? 'p-2' :
          shellPadding === 3 ? 'p-3' :
          shellPadding === 4 ? 'p-4' :
          shellPadding === 5 ? 'p-5' :
          shellPadding === 6 ? 'p-6' :
          shellPadding === 7 ? 'p-7' :
          shellPadding === 8 ? 'p-8' :
          'p-2',
          innerClassName
        )}
      >
        {children}
      </div>
    </Component>
  );
}

/**
 * Reveal — IntersectionObserver-driven cinematic entry.
 * Each child element fades up + blurs in.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  as: Component = 'div',
  threshold = 0.15,
  once = true,
  ...props
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: React.ElementType;
  threshold?: number;
  once?: boolean;
} & React.HTMLAttributes<HTMLElement>) {
  const ref = React.useRef<HTMLElement>(null);
  const [inView, setInView] = React.useState(false);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) io.unobserve(entry.target);
        } else if (!once) {
          setInView(false);
        }
      },
      { threshold, rootMargin: '0px 0px -8% 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold, once]);

  return (
    <Component
      ref={ref as React.Ref<HTMLElement>}
      className={cn(
        'transition-all',
        inView
          ? 'opacity-100 translate-y-0 blur-0'
          : 'opacity-0 translate-y-6 blur-[6px]',
        className
      )}
      style={{
        transitionDuration: '900ms',
        transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
        transitionDelay: `${delay}ms`,
        ...props.style,
      }}
      {...props}
    >
      {children}
    </Component>
  );
}

/**
 * Stagger — children container that staggers its Reveal children.
 */
export function Stagger({
  children,
  className,
  step = 80,
  startDelay = 0,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { step?: number; startDelay?: number }) {
  return (
    <div className={className} {...props}>
      {React.Children.map(children, (child, i) => {
        if (!React.isValidElement(child)) return child;
        return React.cloneElement(child as React.ReactElement<{ delay?: number; style?: React.CSSProperties }>, {
          delay: startDelay + i * step,
        });
      })}
    </div>
  );
}

/**
 * Eyebrow — small pill above headings.
 */
export function Eyebrow({
  children,
  className,
  dot = true,
}: {
  children: React.ReactNode;
  className?: string;
  dot?: boolean;
}) {
  return (
    <span className={cn('eyebrow', className)}>
      {dot && <span className="eyebrow-dot" />}
      {children}
    </span>
  );
}

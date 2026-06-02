'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

/**
 * BouncyNumber — counts up with a spring-out curve.
 * Reaches target value with a smooth interpolation.
 */
export function BouncyNumber({
  value,
  duration = 1200,
  format = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 0 }),
  className,
  prefix,
  suffix,
  decimals = 0,
}: {
  value: number;
  duration?: number;
  format?: (n: number) => string;
  className?: string;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}) {
  const [display, setDisplay] = React.useState(0);
  const ref = React.useRef<HTMLSpanElement>(null);
  const startedRef = React.useRef(false);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setDisplay(value);
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !startedRef.current) {
          startedRef.current = true;
          const start = performance.now();
          const from = 0;
          const to = value;

          const tick = (now: number) => {
            const t = Math.min(1, (now - start) / duration);
            // Spring-out exponential
            const eased = 1 - Math.pow(1 - t, 4);
            const current = from + (to - from) * eased;
            setDisplay(current);
            if (t < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [value, duration]);

  const text = format(display);

  return (
    <span ref={ref} className={cn('font-numeric tabular-nums', className)}>
      {prefix}
      {text}
      {suffix}
    </span>
  );
}

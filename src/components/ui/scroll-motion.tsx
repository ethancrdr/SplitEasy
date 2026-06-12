'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

/**
 * GSAP-aware scroll primitives.
 * These are used inside the landing page to add cinematic
 * parallax, scrubbed text reveals, and image scale-fade effects.
 *
 * Each primitive registers a single ScrollTrigger and cleans up on unmount.
 * They all use scrub (or short tweens) and respect prefers-reduced-motion.
 */
import type gsapNs from 'gsap';
import type { ScrollTrigger as ScrollTriggerT } from 'gsap/ScrollTrigger';

type GSAP = typeof gsapNs;
type ScrollTriggerAPI = typeof ScrollTriggerT;

export function useGSAP() {
  const ctxRef = React.useRef<{
    gsap: GSAP;
    ScrollTrigger: ScrollTriggerAPI;
    ctx: gsap.Context;
  } | null>(null);

  const ready = React.useCallback(async () => {
    if (typeof window === 'undefined') return null;
    if (ctxRef.current) return ctxRef.current;
    const [gsapModule, STModule] = await Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger'),
    ]);
    const gsap = (gsapModule as unknown as { default: GSAP }).default ?? (gsapModule as unknown as GSAP);
    const ScrollTrigger = (STModule as unknown as { ScrollTrigger: ScrollTriggerAPI }).ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => undefined);
    ctxRef.current = { gsap, ScrollTrigger, ctx };
    return ctxRef.current;
  }, []);

  React.useEffect(() => {
    return () => {
      ctxRef.current?.ctx.revert();
      ctxRef.current = null;
    };
  }, []);

  return { ready };
}

const reducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Parallax — moves a child up or down as the user scrolls past it.
 * `strength` in pixels: how far it travels relative to its position.
 */
export function Parallax({
  children,
  strength = 80,
  className,
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const { ready } = useGSAP();

  React.useEffect(() => {
    let isMounted = true;
    ready().then((ctx) => {
      if (!ctx || !isMounted || !ref.current) return;
      const { gsap, ScrollTrigger, ctx: gctx } = ctx;
      if (reducedMotion()) return;
      gctx.add(() => {
        gsap.fromTo(
          ref.current,
          { y: strength },
          {
            y: -strength,
            ease: 'none',
            scrollTrigger: {
              trigger: ref.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          }
        );
      });
    });
    return () => {
      isMounted = false;
    };
  }, [ready, strength]);

  return (
    <div ref={ref} className={cn('will-change-transform', className)}>
      {children}
    </div>
  );
}

/**
 * ScaleFade — image enters scaled-down and dimmed, then grows + brightens
 * as the user scrolls. Exits dim again.
 */
export function ScaleFade({
  children,
  className,
  from = 0.85,
  to = 1,
  dimOpacity = 0.4,
}: {
  children: React.ReactNode;
  className?: string;
  from?: number;
  to?: number;
  dimOpacity?: number;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const { ready } = useGSAP();

  React.useEffect(() => {
    let isMounted = true;
    ready().then((ctx) => {
      if (!ctx || !isMounted || !ref.current) return;
      const { gsap, ScrollTrigger, ctx: gctx } = ctx;
      if (reducedMotion()) return;
      gctx.add(() => {
        gsap.fromTo(
          ref.current,
          { scale: from, opacity: dimOpacity, filter: 'blur(6px)' },
          {
            scale: to,
            opacity: 1,
            filter: 'blur(0px)',
            ease: 'power2.out',
            scrollTrigger: {
              trigger: ref.current,
              start: 'top 85%',
              end: 'top 25%',
              scrub: 0.8,
            },
          }
        );
      });
    });
    return () => {
      isMounted = false;
    };
  }, [ready, from, to, dimOpacity]);

  return (
    <div ref={ref} className={cn('will-change-transform', className)}>
      {children}
    </div>
  );
}

/**
 * ScrubText — splits a paragraph into words, then animates each
 * word's opacity from 0.18 to 1.0 as the user scrolls through the
 * trigger. Cinematic "word-by-word" reveal.
 */
export function ScrubText({
  text,
  className,
  wordClassName,
  fromOpacity = 0.18,
  stagger = 0.04,
}: {
  text: string;
  className?: string;
  wordClassName?: string;
  fromOpacity?: number;
  stagger?: number;
}) {
  const ref = React.useRef<HTMLParagraphElement>(null);
  const { ready } = useGSAP();
  const words = React.useMemo(() => text.split(/(\s+)/), [text]);

  React.useEffect(() => {
    let isMounted = true;
    ready().then((ctx) => {
      if (!ctx || !isMounted || !ref.current) return;
      const { gsap, ScrollTrigger, ctx: gctx } = ctx;
      if (reducedMotion()) return;
      const targets = ref.current.querySelectorAll<HTMLElement>('[data-scrub-word]');
      if (targets.length === 0) return;
      gctx.add(() => {
        gsap.fromTo(
          targets,
          { opacity: fromOpacity },
          {
            opacity: 1,
            ease: 'none',
            stagger,
            scrollTrigger: {
              trigger: ref.current,
              start: 'top 80%',
              end: 'bottom 60%',
              scrub: 0.6,
            },
          }
        );
      });
    });
    return () => {
      isMounted = false;
    };
  }, [ready, fromOpacity, stagger]);

  return (
    <p ref={ref} className={cn('text-pretty', className)}>
      {words.map((w, i) =>
        /\s+/.test(w) ? (
          <span key={i}>{w}</span>
        ) : (
          <span
            key={i}
            data-scrub-word
            className={cn('inline-block opacity-[0.18]', wordClassName)}
            style={{ opacity: fromOpacity }}
          >
            {w}
          </span>
        )
      )}
    </p>
  );
}

/**
 * PinSection — pins the left column (typically a heading) while the right
 * column scrolls past it. Classic editorial pinned-stack.
 *
 * The "stack" variant overlays multiple cards and pushes them in
 * sequence as the user scrolls.
 */
export function PinnedScroll({
  children,
  pin,
  endDistance = '+=120%',
  className,
}: {
  children: React.ReactNode;
  pin: React.ReactNode;
  endDistance?: string;
  className?: string;
}) {
  const sectionRef = React.useRef<HTMLDivElement>(null);
  const pinRef = React.useRef<HTMLDivElement>(null);
  const { ready } = useGSAP();

  React.useEffect(() => {
    let isMounted = true;
    ready().then((ctx) => {
      if (!ctx || !isMounted || !sectionRef.current || !pinRef.current) return;
      const { gsap, ScrollTrigger, ctx: gctx } = ctx;
      if (reducedMotion()) return;
      gctx.add(() => {
        ScrollTrigger.matchMedia({
          '(min-width: 768px)': () => {
            ScrollTrigger.create({
              trigger: sectionRef.current,
              start: 'top top',
              end: endDistance,
              pin: pinRef.current,
              pinSpacing: false,
            });
          },
        });
      });
    });
    return () => {
      isMounted = false;
    };
  }, [ready, endDistance]);

  return (
    <section ref={sectionRef} className={cn('relative', className)}>
      <div className="md:grid md:grid-cols-12 gap-8 md:gap-12">
        <div ref={pinRef} className="md:col-span-5">
          {pin}
        </div>
        <div className="md:col-span-7">{children}</div>
      </div>
    </section>
  );
}

/**
 * StackedCards — children stack on top of each other and reveal one
 * at a time as the user scrolls. Each card pins while the next enters
 * from below.
 */
export function StackedCards({
  cards,
  className,
}: {
  cards: { title: string; body: string; tag: string }[];
  className?: string;
}) {
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const { ready } = useGSAP();

  React.useEffect(() => {
    let isMounted = true;
    ready().then((ctx) => {
      if (!ctx || !isMounted || !wrapRef.current) return;
      const { gsap, ScrollTrigger, ctx: gctx } = ctx;
      if (reducedMotion()) return;
      const panels = gsap.utils.toArray<HTMLElement>('[data-stack-card]', wrapRef.current);
      if (panels.length <= 1) return;
      gctx.add(() => {
        ScrollTrigger.matchMedia({
          '(min-width: 768px)': () => {
            panels.forEach((panel, i) => {
              if (i === panels.length - 1) return;
              ScrollTrigger.create({
                trigger: panel,
                start: 'top top',
                endTrigger: wrapRef.current,
                end: 'bottom bottom',
                pin: true,
                pinSpacing: false,
                anticipatePin: 1,
              });
            });
            // Each panel enters from below
            panels.forEach((panel, i) => {
              gsap.set(panel, { zIndex: i + 1 });
              gsap.fromTo(
                panel,
                { y: 60, opacity: 0, scale: 0.97 },
                {
                  y: 0,
                  opacity: 1,
                  scale: 1,
                  ease: 'power2.out',
                  immediateRender: false,
                  scrollTrigger: {
                    trigger: panel,
                    start: 'top 92%',
                    end: 'top 38%',
                    scrub: 0.6,
                  },
                }
              );
            });
          },
        });
      });
    });
    return () => {
      isMounted = false;
    };
  }, [ready]);

  return (
    <div ref={wrapRef} className={cn('relative', className)}>
      {cards.map((card, i) => (
        <div
          key={i}
          data-stack-card
          className="min-h-[70vh] md:min-h-[80vh] flex items-center justify-center px-2"
        >
          <div className="w-full max-w-2xl rounded-[32px] border border-[var(--border)]/60 bg-white p-10 md:p-14 shadow-float">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F4F4F1] text-[11px] font-semibold tracking-[0.16em] uppercase text-[#0A0A0A]">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]" />
              {card.tag}
            </span>
            <h3 className="mt-6 font-display text-[32px] md:text-[44px] leading-[1.05] tracking-[-0.035em] font-semibold text-[#0A0A0A] text-balance">
              {card.title}
            </h3>
            <p className="mt-4 text-[16px] leading-[1.55] text-[#2A2A2A] max-w-[520px] text-pretty">
              {card.body}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * CountUp — number scrubs from 0 to target as the user scrolls past.
 */
export function CountUp({
  to,
  duration = 1.6,
  prefix = '',
  suffix = '',
  className,
  format = (n: number) => Math.round(n).toLocaleString('en-US'),
}: {
  to: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  format?: (n: number) => string;
}) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const { ready } = useGSAP();
  const objRef = React.useRef({ v: 0 });

  React.useEffect(() => {
    let isMounted = true;
    ready().then((ctx) => {
      if (!ctx || !isMounted || !ref.current) return;
      const { gsap, ScrollTrigger, ctx: gctx } = ctx;
      if (reducedMotion()) {
        if (ref.current) ref.current.textContent = `${prefix}${format(to)}${suffix}`;
        return;
      }
      objRef.current = { v: 0 };
      gctx.add(() => {
        gsap.to(objRef.current, {
          v: to,
          duration,
          ease: 'power2.out',
          onUpdate: () => {
            if (ref.current) {
              ref.current.textContent = `${prefix}${format(objRef.current.v)}${suffix}`;
            }
          },
          scrollTrigger: {
            trigger: ref.current,
            start: 'top 85%',
            once: true,
          },
        });
      });
    });
    return () => {
      isMounted = false;
    };
  }, [ready, to, duration, prefix, suffix, format]);

  return (
    <span ref={ref} className={cn('font-numeric tabular-nums', className)}>
      {prefix}0{suffix}
    </span>
  );
}

/**
 * HorizontalScroll — turns a vertical list into a horizontal scroll
 * where the user scrolls vertically but content moves horizontally.
 * Classic editorial showcase.
 */
export function HorizontalScroll({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const trackRef = React.useRef<HTMLDivElement>(null);
  const { ready } = useGSAP();

  React.useEffect(() => {
    let isMounted = true;
    ready().then((ctx) => {
      if (!ctx || !isMounted || !wrapRef.current || !trackRef.current) return;
      const { gsap, ScrollTrigger, ctx: gctx } = ctx;
      if (reducedMotion()) return;
      gctx.add(() => {
        ScrollTrigger.matchMedia({
          '(min-width: 768px)': () => {
            const distance = () => trackRef.current!.scrollWidth - window.innerWidth;
            gsap.to(trackRef.current, {
              x: () => -distance(),
              ease: 'none',
              scrollTrigger: {
                trigger: wrapRef.current,
                start: 'top top',
                end: () => `+=${distance()}`,
                scrub: 0.6,
                pin: true,
                invalidateOnRefresh: true,
              },
            });
          },
        });
      });
    });
    return () => {
      isMounted = false;
    };
  }, [ready]);

  return (
    <section ref={wrapRef} className="relative overflow-hidden">
      <div ref={trackRef} className={cn('flex gap-6 md:gap-8 will-change-transform px-5 md:px-10', className)}>
        {children}
      </div>
    </section>
  );
}

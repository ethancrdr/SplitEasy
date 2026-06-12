'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { Avatar as AvatarRoot, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card as CardRoot } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';

const currencySymbols: Record<string, string> = {
  USD: '$', EUR: '€', GBP: '£', CRC: '₡', MXN: '$', COP: '$'
};

export function fmt(n: number, symbol = '$') {
  return symbol + Math.abs(n).toLocaleString('en-US');
}

export function signed(n: number, symbol = '$') {
  return (n < 0 ? '−' : '+') + symbol + Math.abs(n).toLocaleString('en-US');
}

export function getInitials(name: string) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

export function Avatar({ name, size = 36, ring = false }: { name: string; size?: number; ring?: boolean }) {
  const initials = getInitials(name);
  const colors = ['#1FC9A0', '#FF8C7A', '#F5B73C', '#9B8CFF', '#56B6E6', '#F47FB0'];
  const colorIndex = name.charCodeAt(0) % colors.length;
  const color = colors[colorIndex];

  return (
    <div
      className="font-display flex items-center justify-center rounded-full flex-shrink-0"
      style={{
        width: size,
        height: size,
        background: color,
        color: '#fff',
        fontWeight: 600,
        fontSize: size * 0.4,
        boxShadow: ring ? `0 0 0 2px var(--surface)` : 'none',
      }}
    >
      {initials}
    </div>
  );
}

export function AvatarStack({ members, size = 28, max = 5 }: { members: { id: string; name: string }[]; size?: number; max?: number }) {
  const shown = members.slice(0, max);
  const extra = members.length - shown.length;

  return (
    <div className="flex items-center">
      {shown.map((m, i) => (
        <div key={m.id} style={{ marginLeft: i === 0 ? 0 : -size * 0.32 }}>
          <Avatar name={m.name} size={size} ring={true} />
        </div>
      ))}
      {extra > 0 && (
        <div
          className="font-display flex items-center justify-center"
          style={{
            marginLeft: -size * 0.32,
            width: size,
            height: size,
            borderRadius: size,
            background: 'var(--bg-elevated)',
            color: 'var(--foreground-soft)',
            fontWeight: 600,
            fontSize: size * 0.36,
            boxShadow: '0 0 0 2px var(--surface)',
          }}
        >
          +{extra}
        </div>
      )}
    </div>
  );
}

export function Card({ children, className, onClick, hover = false }: { children: React.ReactNode; className?: string; onClick?: () => void; hover?: boolean }) {
  return (
    <CardRoot
      className={cn(
        'rounded-[20px] shadow-[0_2px_10px_rgba(30,43,40,0.05),0_1px_3px_rgba(30,43,40,0.04)] transition-all duration-150',
        hover && 'hover:-translate-y-1 hover:shadow-[0_10px_26px_rgba(30,43,40,0.10)] cursor-pointer',
        className
      )}
      onClick={onClick}
    >
      {children}
    </CardRoot>
  );
}

export function BalanceTag({ kind, amount, symbol }: { kind: 'owed' | 'owe' | 'settled'; amount: number; symbol: string }) {
  if (kind === 'settled') {
    return (
      <span className="inline-flex items-center gap-1.5 bg-[var(--bg-elevated)] text-[var(--foreground-soft)] font-extrabold text-[12.5px] px-[10px] py-1.5 rounded-[10px]">
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 12.5l4.5 4.5L19 7" />
        </svg>
        Al día
      </span>
    );
  }
  const isOwe = kind === 'owe';
  return (
    <div className="text-right">
      <p className="text-[11px] font-extrabold uppercase tracking-[0.4px] text-[var(--destructive)]">{isOwe ? 'Debes' : 'Te deben'}</p>
      <p className="font-numeric text-[19px] font-semibold text-[var(--destructive)] mt-0.5">{fmt(amount, symbol)}</p>
    </div>
  );
}

export function SectionTitle({ children, action, onAction }: { children: React.ReactNode; action?: string; onAction?: () => void }) {
  return (
    <div className="flex items-baseline justify-between mb-4">
      <h2 className="font-display text-[20px] font-semibold text-[var(--foreground)]">{children}</h2>
      {action && (
        <button onClick={onAction} className="bg-none border-none cursor-pointer text-sm font-extrabold text-[var(--primary-dk)]">
          {action}
        </button>
      )}
    </div>
  );
}

export function CategoryTile({ icon, tint = '#E6F8F2', color = '#12A382', size = 44, r = 14 }: { icon: React.ReactNode; tint?: string; color?: string; size?: number; r?: number }) {
  return (
    <div
      className="flex items-center justify-center flex-shrink-0"
      style={{
        width: size,
        height: size,
        borderRadius: r,
        background: tint,
      }}
    >
      <div style={{ width: size * 0.5, height: size * 0.5, color }}>{icon}</div>
    </div>
  );
}

export function SegmentedControl({ options, active, onChange, small = false }: { options: { id: string; label: string; icon?: React.ReactNode }[]; active: string; onChange: (id: string) => void; small?: boolean }) {
  return (
    <div
      className="inline-flex bg-[var(--bg-elevated)] rounded-[14px] p-[4px] gap-[4px]"
    >
      {options.map((o) => {
        const isActive = o.id === active;
        return (
          <button
            key={o.id}
            onClick={() => onChange(o.id)}
            className={cn(
              'inline-flex items-center gap-1.5 px-5 py-2.5 rounded-[11px] text-sm font-bold transition-all',
              isActive
                ? 'bg-[var(--surface)] shadow-[0_2px_6px_rgba(30,43,40,0.10)] text-[var(--foreground)]'
                : 'text-[var(--muted)] hover:text-[var(--foreground-soft)]'
            )}
          >
            {o.icon && (
              <span style={{ color: isActive ? 'var(--primary-dk)' : 'var(--muted)' }}>{o.icon}</span>
            )}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function MintButton({ children, className, onClick, variant = 'primary' }: { children: React.ReactNode; className?: string; onClick?: () => void; variant?: 'primary' | 'ghost' | 'danger' }) {
  if (variant === 'ghost') {
    return (
      <button
        onClick={onClick}
        className={cn(
          'inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[14px] bg-[var(--primary-soft)] text-[var(--primary-dk)] font-extrabold text-[14.5px] hover:brightness-95 transition-all',
          className
        )}
      >
        {children}
      </button>
    );
  }
  if (variant === 'danger') {
    return (
      <button
        onClick={onClick}
        className={cn(
          'inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[14px] bg-[#FFE9E5] text-[var(--destructive)] font-extrabold text-[14.5px] hover:brightness-95 transition-all',
          className
        )}
      >
        {children}
      </button>
    );
  }
  return (
    <button
      onClick={onClick}
      className={cn(
        'inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[14px] bg-[var(--primary)] text-white font-bold text-[14.5px] shadow-[0_10px_24px_rgba(31,201,160,0.4)] hover:shadow-[0_14px_30px_rgba(31,201,160,0.48)] hover:-translate-y-0.5 transition-all duration-150',
        className
      )}
    >
      {children}
    </button>
  );
}

export function IconButton({ children, onClick, className, ...rest }: { children: React.ReactNode; onClick?: () => void; className?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-11 h-11 rounded-[13px] bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center hover:bg-[var(--bg-elevated)] transition-all',
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function EmptyState({ icon, title, description, action }: { icon: React.ReactNode; title: string; description: string; action?: { label: string; onClick: () => void } }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[24px] border-2 border-dashed border-[var(--border)] bg-[var(--surface)] p-14 text-center">
      <div className="w-24 h-24 rounded-[30px] bg-[var(--primary-soft)] flex items-center justify-center relative">
        {icon}
        {action && (
          <div className="absolute right-[-6px] bottom-[-6px] w-9 h-9 rounded-[13px] bg-[var(--primary)] flex items-center justify-center shadow-[0_6px_14px_rgba(31,201,160,0.4)]">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14M5 12h14" />
            </svg>
          </div>
        )}
      </div>
      <h3 className="font-display text-[22px] font-semibold text-[var(--foreground)] mt-6">{title}</h3>
      <p className="text-[15px] text-[var(--muted)] font-semibold mt-2 max-w-[320px] leading-relaxed">
        {description}
      </p>
      {action && (
        <button
          onClick={action.onClick}
          className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-[15px] bg-primary text-white font-bold text-[15px] shadow-[0_10px_24px_rgba(31,201,160,0.4)]"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14M5 12h14" />
          </svg>
          {action.label}
        </button>
      )}
    </div>
  );
}

export function getCategoryInfo(category: string): { icon: React.ReactNode; tint: string; color: string; label: string } {
  const categories: Record<string, { icon: React.ReactNode; tint: string; color: string; label: string }> = {
    food: {
      icon: <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M7 3v7a2 2 0 002 2v9M7 3v4M9 3v4M16 3c-1.5 0-2.5 1.5-2.5 4S15 11 16 11s2.5-1 2.5-4S17.5 3 16 3zM16 11v10" /></svg>,
      tint: '#FFE9E5', color: '#FF7A6B', label: 'Comida'
    },
    travel: {
      icon: <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 16l1.4-5A2 2 0 018.3 9.5h7.4a2 2 0 011.9 1.5L19 16M4 16h16v3H4z" /><circle cx="7.5" cy="16.5" r="1" fill="currentColor" stroke="none" /><circle cx="16.5" cy="16.5" r="1" fill="currentColor" stroke="none" /></svg>,
      tint: '#E6F8F2', color: '#12A382', label: 'Transporte'
    },
    accommodation: {
      icon: <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 17v-5a2 2 0 012-2h12a2 2 0 012 2v5M4 13h16M4 17v2M20 17v2" /></svg>,
      tint: '#FFF1DC', color: '#F5B73C', label: 'Alojamiento'
    },
    entertainment: {
      icon: <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 6h14l-7 7-7-7zM12 13v5M8 18h8" /></svg>,
      tint: '#EFEBFF', color: '#9B8CFF', label: 'Entretenimiento'
    },
    shopping: {
      icon: <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 4h7l9 9-7 7-9-9z" /><circle cx="8.5" cy="8.5" r="1.5" /></svg>,
      tint: '#E2F1FF', color: '#56B6E6', label: 'Compras'
    },
    utilities: {
      icon: <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6M9 8h6M7 3h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>,
      tint: '#E6F8F2', color: '#12A382', label: 'Facturas'
    },
    health: {
      icon: <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>,
      tint: '#FFE9E5', color: '#FF7A6B', label: 'Salud'
    },
    other: {
      icon: <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>,
      tint: '#EAEFED', color: '#8A9994', label: 'Otro'
    },
  };
  return categories[category] || categories.other;
}
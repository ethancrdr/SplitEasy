'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import {
  House,
  Bell,
  Wallet,
  User,
  Plus,
  SignOut,
  ArrowsLeftRight,
  MagnifyingGlass,
} from '@phosphor-icons/react/dist/ssr';
import { useT } from '@/lib/i18n/I18nProvider';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { LanguageSwitcher } from '@/components/ui/language-switcher';

interface User {
  id: string;
  email: string;
  user_metadata: {
    full_name?: string;
    avatar_url?: string;
  };
}

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const t = useT();
  const [user, setUser] = React.useState<User | null>(null);
  const [loading, setLoading] = React.useState(true);

  const supabase = createClient();

  const NAV_ITEMS = React.useMemo(
    () => [
      { id: '/dashboard', label: t('nav.dashboard'), icon: House },
      { id: '/activity', label: t('nav.activity'), icon: Bell },
      { id: '/balances', label: t('nav.balances'), icon: Wallet },
      { id: '/profile', label: t('nav.profile'), icon: User },
    ],
    [t]
  );

  React.useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      setUser(user as User);
      setLoading(false);
    };
    getUser();
  }, [router, supabase]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast.success(t('common.signOut'));
    router.push('/login');
    router.refresh();
  };

  if (loading) {
    return (
      <div className="min-h-[100dvh] bg-[var(--bg)] flex">
        <aside className="w-64 flex-shrink-0 border-r border-[var(--border)] bg-[var(--surface)]/60 backdrop-blur-2xl max-lg:hidden p-6">
          <div className="flex items-center gap-2.5 mb-10">
            <div className="w-8 h-8 shimmer rounded-full" />
            <div className="h-4 w-24 shimmer rounded-md" />
          </div>
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-11 shimmer rounded-full" />
            ))}
          </div>
          <div className="mt-6 h-12 shimmer rounded-full" />
        </aside>
        <div className="flex-1 p-10 max-md:p-4">
          <div className="max-w-[1320px] mx-auto space-y-8">
            <div className="h-12 w-72 shimmer rounded-md" />
            <div className="h-44 shimmer rounded-[32px]" />
            <div className="grid grid-cols-3 gap-5">
              <div className="h-56 shimmer rounded-[24px] col-span-2" />
              <div className="h-56 shimmer rounded-[24px]" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const initials = user?.user_metadata?.full_name
    ? user.user_metadata.full_name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : user?.email?.[0]?.toUpperCase() || '?';

  const getActiveId = () => {
    if (pathname.startsWith('/trips')) return '/dashboard';
    if (pathname === '/balances') return '/balances';
    if (pathname === '/activity') return '/activity';
    if (pathname === '/profile' || pathname.startsWith('/settings')) return '/profile';
    return pathname;
  };

  const activeId = getActiveId();

  return (
    <div className="min-h-[100dvh] bg-[var(--bg)] flex">
      {/* Desktop sidebar */}
      <aside className="w-[260px] flex-shrink-0 flex flex-col border-r border-[var(--border)] bg-[var(--surface)]/40 backdrop-blur-2xl max-lg:hidden">
        <div className="px-6 pt-6 pb-4">
          <Link href="/dashboard" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-full bg-[var(--foreground)] flex items-center justify-center transition-transform duration-500 group-hover:rotate-180" style={{ transitionTimingFunction: 'cubic-bezier(0.32,0.72,0,1)' }}>
              <ArrowsLeftRight size={14} weight="bold" className="text-[var(--bg)]" />
            </div>
            <span className="font-display text-[15px] font-semibold tracking-[-0.02em] text-[var(--foreground)]">
              {t('common.appName')}
            </span>
          </Link>
        </div>

        <div className="px-4 pt-3 pb-2 flex items-center gap-1.5">
          <button
            onClick={() => {
              const event = new KeyboardEvent('keydown', { key: 'k', metaKey: true, ctrlKey: true });
              window.dispatchEvent(event);
            }}
            className="flex-1 flex items-center gap-2.5 px-3.5 py-2.5 rounded-full bg-[var(--bg)] border border-[var(--border)] text-[12.5px] text-[var(--muted)] font-medium hover:bg-[var(--surface-2)] transition-colors duration-300"
          >
            <MagnifyingGlass size={14} weight="regular" />
            <span className="flex-1 text-left">{t('nav.search')}</span>
            <kbd className="px-1.5 h-5 rounded-md bg-[var(--surface)] border border-[var(--border)] text-[10.5px] font-bold text-[var(--muted)]">⌘K</kbd>
          </button>
          <ThemeToggle />
        </div>

        <nav className="flex-1 flex flex-col gap-1 px-3 py-3">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                href={item.id}
                className={cn(
                  'group flex items-center gap-3 px-3.5 py-2.5 rounded-full text-[13.5px] font-semibold transition-all duration-500',
                  isActive
                    ? 'bg-[var(--foreground)] text-[var(--bg)] shadow-[0_2px_4px_rgba(0,0,0,0.08),0_8px_20px_rgba(0,0,0,0.12)]'
                    : 'text-[var(--foreground-soft)] hover:bg-[var(--surface)] hover:text-[var(--foreground)]'
                )}
                style={{ transitionTimingFunction: 'cubic-bezier(0.32,0.72,0,1)' }}
              >
                <Icon size={18} weight={isActive ? 'fill' : 'regular'} />
                <span>{item.label}</span>
                {item.id === '/activity' && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[var(--destructive)] pulse-soft" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4">
          <Link
            href="/trips/new"
            className="group flex items-center justify-center gap-2 w-full px-4 py-3 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-[13.5px] font-semibold shadow-[0_4px_12px_rgba(31,201,160,0.32)] hover:shadow-[0_6px_16px_rgba(31,201,160,0.42)] hover:-translate-y-0.5 transition-all duration-500"
            style={{ transitionTimingFunction: 'cubic-bezier(0.32,0.72,0,1)' }}
          >
            <Plus size={14} weight="bold" />
            <span>{t('nav.newTrip')}</span>
          </Link>
        </div>

        <div className="p-3 border-t border-[var(--border)] space-y-2">
          <div className="px-2">
            <LanguageSwitcher />
          </div>
          <Link
            href="/profile"
            className="flex items-center gap-3 px-2 py-2 rounded-full hover:bg-[var(--surface)] transition-colors duration-300"
          >
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#1FC9A0] to-[#9B8CFF] flex items-center justify-center text-white text-[12px] font-semibold ring-[2px] ring-[var(--surface)]">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[12.5px] font-semibold text-[var(--foreground)] truncate">
                {user?.user_metadata?.full_name || 'You'}
              </p>
              <p className="text-[11px] text-[var(--muted)] truncate">{user?.email}</p>
            </div>
            <button
              onClick={(e) => {
                e.preventDefault();
                handleSignOut();
              }}
              className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--muted)] hover:bg-[var(--bg)] hover:text-[var(--foreground)] transition-colors duration-300"
              aria-label={t('common.signOut')}
            >
              <SignOut size={14} weight="regular" />
            </button>
          </Link>
        </div>
      </aside>

      {/* Mobile top + bottom */}
      <div className="flex-1 flex flex-col min-w-0 lg:hidden">
        <header className="sticky top-0 z-40 flex items-center gap-3 px-4 py-3 bg-[var(--surface)]/85 backdrop-blur-2xl border-b border-[var(--border)]">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[var(--foreground)] flex items-center justify-center">
              <ArrowsLeftRight size={14} weight="bold" className="text-[var(--bg)]" />
            </div>
            <span className="font-display text-[14px] font-semibold tracking-[-0.02em] text-[var(--foreground)]">
              {t('common.appName')}
            </span>
          </Link>
          <div className="flex-1" />
          <LanguageSwitcher compact />
          <ThemeToggle />
          <button
            className="w-10 h-10 rounded-full flex items-center justify-center text-[var(--muted)] hover:bg-[var(--surface)] transition-colors duration-300 relative"
            aria-label="Notifications"
          >
            <Bell size={18} weight="regular" />
            <span className="absolute top-2 right-2.5 w-1.5 h-1.5 rounded-full bg-[var(--destructive)] pulse-soft" />
          </button>
        </header>

        <main className="flex-1 overflow-auto pb-24">{children}</main>

        <nav className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around py-2 px-2 bg-[var(--surface)]/85 backdrop-blur-2xl border-t border-[var(--border)] lg:hidden">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                href={item.id}
                className="flex flex-col items-center gap-1 py-1.5 px-3 min-w-[60px] relative"
              >
                {isActive && (
                  <span
                    className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-[var(--foreground)]"
                    style={{ transition: 'all 400ms cubic-bezier(0.32,0.72,0,1)' }}
                  />
                )}
                <Icon size={22} weight={isActive ? 'fill' : 'regular'} className={isActive ? 'text-[var(--foreground)]' : 'text-[var(--muted-soft)]'} />
                <span
                  className={`text-[10.5px] font-semibold tracking-wide ${
                    isActive ? 'text-[var(--foreground)]' : 'text-[var(--muted-soft)]'
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      <main className="flex-1 overflow-auto max-lg:hidden">{children}</main>
    </div>
  );
}

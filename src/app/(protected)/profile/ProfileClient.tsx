'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useTheme } from 'next-themes';
import { Card, Avatar } from '@/components/ui/wireframe';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MagneticButton } from '@/components/ui/magnetic-button';
import { CURRENCIES } from '@/lib/constants';
import { useT } from '@/lib/i18n/I18nProvider';
import { updateProfile } from './actions';
import type { User } from '@supabase/supabase-js';

interface ProfileClientProps {
  user: User;
  profile: {
    id: string;
    full_name: string;
    avatar_url: string | null;
    default_currency?: string | null;
    email_notifications?: boolean | null;
  } | null;
}

export function ProfileClient({ user, profile }: ProfileClientProps) {
  const t = useT();
  const router = useRouter();
  const { theme, setTheme } = useTheme();

  const [editOpen, setEditOpen] = React.useState(false);
  const [currencyOpen, setCurrencyOpen] = React.useState(false);
  const [notifOpen, setNotifOpen] = React.useState(false);
  const [themeOpen, setThemeOpen] = React.useState(false);

  const [fullName, setFullName] = React.useState(profile?.full_name || '');
  const [currency, setCurrency] = React.useState(profile?.default_currency || 'MXN');
  const [emailNotif, setEmailNotif] = React.useState(profile?.email_notifications ?? true);
  const [saving, setSaving] = React.useState(false);

  const userName = profile?.full_name || user.email?.split('@')[0] || 'User';

  const themeLabel = theme === 'dark'
    ? t('profile.appearanceDark')
    : theme === 'light'
      ? t('profile.appearanceLight')
      : t('profile.appearanceSystem');

  const ROWS = [
    { icon: '👤', label: t('profile.editProfile'), key: 'edit', value: undefined as string | undefined },
    { icon: '💰', label: t('profile.defaultCurrency'), key: 'currency', value: currency },
    { icon: '🔔', label: t('profile.notifications'), key: 'notifications', value: emailNotif ? t('profile.notificationsOn') : t('profile.notificationsOff') },
    { icon: '☀️', label: t('profile.appearance'), key: 'theme', value: themeLabel },
    { icon: '🚪', label: t('profile.signOut'), key: 'signout', value: undefined, destructive: true },
  ];

  const handleRowClick = (key: string) => {
    if (key === 'edit') setEditOpen(true);
    else if (key === 'currency') setCurrencyOpen(true);
    else if (key === 'notifications') setNotifOpen(true);
    else if (key === 'theme') setThemeOpen(true);
    else if (key === 'signout') handleSignOut();
  };

  const handleSignOut = async () => {
    const { createClient } = await import('@/lib/supabase/client');
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  const saveProfile = async (updates: Record<string, unknown>) => {
    setSaving(true);
    try {
      const result = await updateProfile(user.id, updates as {
        full_name?: string;
        default_currency?: string;
        email_notifications?: boolean;
      });
      if (result.error) throw new Error(result.error);
      toast.success(t('toast.settled'));
      router.refresh();
    } catch {
      toast.error(t('toast.error'));
    } finally {
      setSaving(false);
    }
  };

  const handleSaveName = async () => {
    await saveProfile({ full_name: fullName });
    setEditOpen(false);
  };

  const handleSaveCurrency = async (code: string) => {
    setCurrency(code);
    await saveProfile({ default_currency: code });
    setCurrencyOpen(false);
  };

  const handleToggleNotif = async () => {
    const next = !emailNotif;
    setEmailNotif(next);
    await saveProfile({ email_notifications: next });
    setNotifOpen(false);
  };

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <div className="max-w-[1120px] mx-auto px-10 py-9 pb-20">
        <div className="mb-7">
          <h1 className="font-display text-[32px] font-semibold tracking-[-0.4px] text-[var(--foreground)]">
            {t('profile.title')}
          </h1>
        </div>

        {/* Header card */}
        <Card className="rounded-[24px] p-6 flex items-center gap-4 mb-6">
          <Avatar name={userName} size={68} />
          <div className="flex-1 min-w-0">
            <p className="font-display text-[23px] font-semibold text-[var(--foreground)]">{userName}</p>
            <p className="text-[14px] font-bold text-[var(--muted)]">{user.email}</p>
          </div>
          <button
            onClick={() => setEditOpen(true)}
            className="px-4 py-2 rounded-full text-[13.5px] font-semibold text-[var(--foreground)] border border-[var(--border)] hover:bg-[var(--bg)] transition-colors duration-200"
          >
            {t('profile.edit')}
          </button>
        </Card>

        {/* Settings rows */}
        <div className="mt-6">
          <h2 className="font-display text-[20px] font-semibold text-[var(--foreground)] mb-4">
            {t('profile.settings')}
          </h2>
          <Card className="rounded-[20px] shadow-[0_2px_10px_rgba(30,43,40,0.05),0_1px_3px_rgba(30,43,40,0.04)] overflow-hidden">
            {ROWS.map((row, i) => (
              <button
                key={row.key}
                onClick={() => handleRowClick(row.key)}
                className={`w-full flex items-center gap-3.5 px-5 py-4 hover:bg-[var(--bg)] transition-colors duration-200 text-left ${
                  i < ROWS.length - 1 ? 'border-b border-[var(--border-soft)]' : ''
                }`}
              >
                <div className="w-9 h-9 rounded-[12px] bg-[var(--primary-soft)] flex items-center justify-center text-lg flex-shrink-0">
                  {row.icon}
                </div>
                <span className={`flex-1 text-[15.5px] font-bold ${(row as { destructive?: boolean }).destructive ? 'text-[var(--destructive)]' : 'text-[var(--foreground)]'}`}>
                  {row.label}
                </span>
                {row.value && (
                  <span className="text-[14px] font-bold text-[var(--muted)]">{row.value}</span>
                )}
                {!(row as { destructive?: boolean }).destructive && (
                  <svg className="w-4 h-4 text-[var(--muted)] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 6l6 6-6 6" />
                  </svg>
                )}
              </button>
            ))}
          </Card>
        </div>
      </div>

      {/* Edit name dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md rounded-[26px] p-0 overflow-hidden">
          <DialogHeader className="px-6 py-5 border-b border-[var(--border)]">
            <DialogTitle className="font-display text-[20px] font-semibold text-[var(--foreground)]">
              {t('profile.editProfile')}
            </DialogTitle>
            <DialogDescription className="text-[var(--muted)] text-sm">
              {t('profile.editDescription')}
            </DialogDescription>
          </DialogHeader>
          <div className="px-6 py-5 space-y-4">
            <div className="flex justify-center">
              <Avatar name={fullName || '?'} size={80} />
            </div>
            <div>
              <Label className="text-[13px] font-bold text-[var(--muted)] mb-2 block">
                {t('profile.fullName')}
              </Label>
              <Input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={t('profile.fullNamePlaceholder')}
                className="bg-[var(--bg)] border-none rounded-[15px] py-3 px-4 text-[16px] font-bold"
                onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
              />
            </div>
          </div>
          <DialogFooter className="px-6 py-4 border-t border-[var(--border)]">
            <MagneticButton onClick={handleSaveName} variant="primary" size="md" disabled={saving}>
              {t('profile.saveChanges')}
            </MagneticButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Currency dialog */}
      <Dialog open={currencyOpen} onOpenChange={setCurrencyOpen}>
        <DialogContent className="sm:max-w-md rounded-[26px] p-0 overflow-hidden">
          <DialogHeader className="px-6 py-5 border-b border-[var(--border)]">
            <DialogTitle className="font-display text-[20px] font-semibold text-[var(--foreground)]">
              {t('profile.currency.title')}
            </DialogTitle>
            <DialogDescription className="text-[var(--muted)] text-sm">
              {t('profile.currency.description')}
            </DialogDescription>
          </DialogHeader>
          <div className="px-6 py-5">
            <div className="grid grid-cols-3 gap-2">
              {CURRENCIES.map((c) => (
                <button
                  key={c.code}
                  onClick={() => handleSaveCurrency(c.code)}
                  className={`py-3 px-3 rounded-[14px] text-[13.5px] font-semibold transition-all duration-200 ${
                    c.code === currency
                      ? 'bg-[var(--foreground)] text-[var(--bg)]'
                      : 'bg-[var(--bg)] text-[var(--foreground-soft)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  {c.symbol} {c.code}
                </button>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Notifications dialog */}
      <Dialog open={notifOpen} onOpenChange={setNotifOpen}>
        <DialogContent className="sm:max-w-md rounded-[26px] p-0 overflow-hidden">
          <DialogHeader className="px-6 py-5 border-b border-[var(--border)]">
            <DialogTitle className="font-display text-[20px] font-semibold text-[var(--foreground)]">
              {t('profile.notif.title')}
            </DialogTitle>
            <DialogDescription className="text-[var(--muted)] text-sm">
              {t('profile.notif.description')}
            </DialogDescription>
          </DialogHeader>
          <div className="px-6 py-5 flex flex-col gap-3">
            <button
              onClick={handleToggleNotif}
              className={`w-full py-3.5 rounded-[14px] text-[14px] font-bold transition-all duration-200 ${
                emailNotif
                  ? 'bg-[var(--destructive)]/10 text-[var(--destructive)]'
                  : 'bg-[var(--primary)] text-white'
              }`}
            >
              {emailNotif ? t('profile.notif.disable') : t('profile.notif.enable')}
            </button>
            <button
              onClick={() => setNotifOpen(false)}
              className="w-full py-3 rounded-[14px] text-[14px] font-semibold text-[var(--muted)] hover:bg-[var(--bg)] transition-colors duration-200"
            >
              {t('common.cancel')}
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Theme dialog */}
      <Dialog open={themeOpen} onOpenChange={setThemeOpen}>
        <DialogContent className="sm:max-w-md rounded-[26px] p-0 overflow-hidden">
          <DialogHeader className="px-6 py-5 border-b border-[var(--border)]">
            <DialogTitle className="font-display text-[20px] font-semibold text-[var(--foreground)]">
              {t('profile.theme.title')}
            </DialogTitle>
            <DialogDescription className="text-[var(--muted)] text-sm">
              {t('profile.theme.description')}
            </DialogDescription>
          </DialogHeader>
          <div className="px-6 py-5 grid grid-cols-3 gap-2">
            {(['light', 'dark', 'system'] as const).map((value) => {
              const label = value === 'light'
                ? t('profile.appearanceLight')
                : value === 'dark'
                  ? t('profile.appearanceDark')
                  : t('profile.appearanceSystem');
              return (
                <button
                  key={value}
                  onClick={() => { setTheme(value); setThemeOpen(false); }}
                  className={`py-3 px-3 rounded-[14px] text-[13.5px] font-semibold transition-all duration-200 ${
                    theme === value
                      ? 'bg-[var(--foreground)] text-[var(--bg)]'
                      : 'bg-[var(--bg)] text-[var(--foreground-soft)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { storePendingInviteToken } from '@/lib/hooks/useInviteRedirect';
import { toast } from 'sonner';
import { Envelope, Lock } from '@phosphor-icons/react/dist/ssr';
import { AuthShell, AuthPreviewCard } from '@/components/ui/auth-shell';
import { Bezel, Reveal, Eyebrow } from '@/components/ui/primitives';
import { MagneticButton } from '@/components/ui/magnetic-button';
import { useT } from '@/lib/i18n/I18nProvider';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/dashboard';
  const t = useT();

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [googleLoading, setGoogleLoading] = React.useState(false);

  const supabase = createClient();

  React.useEffect(() => {
    if (redirect.startsWith('/invite/')) {
      const token = redirect.replace('/invite/', '');
      storePendingInviteToken(token);
    }
  }, [redirect]);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }

    toast.success(t('auth.login.title'));
    router.push(redirect);
    router.refresh();
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    });
    setGoogleLoading(false);
  };

  return (
    <>
      <Reveal>
        <Eyebrow className="mb-5">{t('common.signIn')}</Eyebrow>
      </Reveal>
      <Reveal delay={80}>
        <h1 className="font-display text-[36px] md:text-[44px] leading-[1.0] tracking-[-0.035em] font-semibold text-[var(--foreground)] mb-2">
          {t('auth.login.title').split(' ')[0]}{' '}
          <span className="font-editorial text-[var(--primary)]">
            {t('auth.login.title').split(' ').slice(1).join(' ')}
          </span>
        </h1>
      </Reveal>
      <Reveal delay={140}>
        <p className="text-[14.5px] text-[var(--muted)] mb-8">
          {t('auth.login.subtitle')}
        </p>
      </Reveal>

      <Reveal delay={200}>
        <button
          onClick={handleGoogleLogin}
          disabled={googleLoading}
          className="mb-5 w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[var(--surface)] text-[var(--foreground)] text-[14.5px] font-semibold border border-[var(--border)] shadow-float hover:border-[var(--muted-soft)] transition-all duration-500 active:scale-[0.98] disabled:opacity-50"
          style={{ transitionTimingFunction: 'cubic-bezier(0.32,0.72,0,1)' }}
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
          </svg>
          {t('common.continueWith')} Google
        </button>
      </Reveal>

      <Reveal delay={260}>
        <div className="flex items-center gap-3 my-6">
          <div className="flex-1 h-px bg-[var(--border)]" />
          <span className="text-[10.5px] font-semibold tracking-[0.18em] uppercase text-[var(--muted-soft)]">{t('common.or')}</span>
          <div className="flex-1 h-px bg-[var(--border)]" />
        </div>
      </Reveal>

      <form onSubmit={handleEmailLogin} className="space-y-4">
        <Reveal delay={320}>
          <Bezel radius="pill" shellPadding={0.5} innerClassName="flex items-center pl-5 pr-1.5 py-1.5">
            <Envelope size={16} weight="regular" className="text-[var(--muted)] flex-shrink-0" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('auth.login.emailPlaceholder')}
              className="flex-1 bg-transparent border-0 outline-none px-3 text-[14px] font-semibold text-[var(--foreground)] placeholder:text-[var(--muted-soft)]"
              required
              autoComplete="email"
            />
          </Bezel>
        </Reveal>

        <Reveal delay={380}>
          <Bezel radius="pill" shellPadding={0.5} innerClassName="flex items-center pl-5 pr-1.5 py-1.5">
            <Lock size={16} weight="regular" className="text-[var(--muted)] flex-shrink-0" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('auth.login.passwordPlaceholder')}
              className="flex-1 bg-transparent border-0 outline-none px-3 text-[14px] font-semibold text-[var(--foreground)] placeholder:text-[var(--muted-soft)]"
              required
              autoComplete="current-password"
            />
          </Bezel>
        </Reveal>

        <Reveal delay={440}>
          <div className="flex items-center justify-between">
            <Link
              href="/forgot-password"
              className="text-[12.5px] font-semibold text-[var(--muted)] hover:text-[var(--foreground)] transition-colors duration-300"
            >
              {t('auth.login.forgotPassword')}
            </Link>
          </div>
        </Reveal>

        <Reveal delay={500}>
          <div className="pt-2">
            <MagneticButton
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              icon="arrow-up-right"
              disabled={loading}
            >
              {loading ? t('common.loading') : t('auth.login.submit')}
            </MagneticButton>
          </div>
        </Reveal>
      </form>

      <Reveal delay={580}>
        <p className="mt-8 text-[13px] text-[var(--muted)] text-center">
          {t('auth.login.noAccount')}{' '}
          <Link href="/signup" className="text-[var(--foreground)] font-semibold hover:text-[var(--primary)] transition-colors duration-300">
            {t('auth.login.signUpLink')}
          </Link>
        </p>
      </Reveal>
    </>
  );
}

export default function LoginPage() {
  return (
    <AuthShell>
      <React.Suspense fallback={<div className="h-96" />}>
        <LoginForm />
      </React.Suspense>
    </AuthShell>
  );
}

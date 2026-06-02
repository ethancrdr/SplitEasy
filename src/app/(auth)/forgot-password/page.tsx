'use client';

import * as React from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'sonner';
import { Envelope, ArrowLeft } from '@phosphor-icons/react/dist/ssr';
import { Bezel, Reveal, Eyebrow } from '@/components/ui/primitives';
import { MagneticButton } from '@/components/ui/magnetic-button';
import { useT } from '@/lib/i18n/I18nProvider';

export default function ForgotPasswordPage() {
  const t = useT();
  const [email, setEmail] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [sent, setSent] = React.useState(false);

  const supabase = createClient();

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });

    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }

    toast.success(t('auth.forgot.sent'));
    setSent(true);
    setLoading(false);
  };

  return (
    <div className="grain-overlay min-h-[100dvh] bg-[var(--bg)] flex items-center justify-center p-5 max-md:p-4">
      <div className="w-full max-w-[420px]">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[var(--muted)] hover:text-[var(--foreground)] transition-colors duration-300 mb-8"
        >
          <ArrowLeft size={14} weight="regular" />
          {t('common.back')}
        </Link>

        <Reveal>
          <Eyebrow className="mb-5">{t('auth.forgot.title')}</Eyebrow>
        </Reveal>
        <Reveal delay={80}>
          <h1 className="font-display text-[36px] md:text-[44px] leading-[1.0] tracking-[-0.035em] font-semibold text-[var(--foreground)] mb-2">
            <span className="font-editorial text-[var(--primary)]">{t('auth.forgot.title').split(' ')[0]}</span>{' '}
            {t('auth.forgot.subtitle')}
          </h1>
        </Reveal>
        <Reveal delay={140}>
          <p className="text-[14.5px] text-[var(--muted)] mb-8">
            {t('auth.forgot.subtitle')}
          </p>
        </Reveal>

        {sent ? (
          <Reveal>
            <Bezel radius="lg" shellPadding={1.5} tone="mint" innerClassName="p-7">
              <p className="text-[14.5px] text-[var(--foreground)] font-semibold mb-2">{t('auth.forgot.sent')}</p>
              <p className="text-[13.5px] text-[var(--muted)] leading-relaxed">
                {email}
              </p>
            </Bezel>
          </Reveal>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            <Reveal delay={200}>
              <Bezel radius="pill" shellPadding={0.5} innerClassName="flex items-center pl-5 pr-1.5 py-1.5">
                <Envelope size={16} weight="regular" className="text-[var(--muted)] flex-shrink-0" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('auth.forgot.emailPlaceholder')}
                  className="flex-1 bg-transparent border-0 outline-none px-3 text-[14px] font-semibold text-[var(--foreground)] placeholder:text-[var(--muted-soft)]"
                  required
                  autoComplete="email"
                />
              </Bezel>
            </Reveal>

            <Reveal delay={260}>
              <div className="pt-2">
                <MagneticButton
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  icon="arrow-up-right"
                  disabled={loading}
                >
                  {loading ? t('common.loading') : t('auth.forgot.submit')}
                </MagneticButton>
              </div>
            </Reveal>
          </form>
        )}

        <p className="mt-8 text-[13px] text-[var(--muted)] text-center">
          {t('auth.forgot.rememberIt')}{' '}
          <Link href="/login" className="text-[var(--foreground)] font-semibold hover:text-[var(--primary)] transition-colors duration-300">
            {t('auth.forgot.signInLink')}
          </Link>
        </p>
      </div>
    </div>
  );
}

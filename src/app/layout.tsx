import type { Metadata } from 'next';
import { Toaster } from 'sonner';
import { ThemeProvider } from '@/lib/theme/ThemeProvider';
import { I18nProvider } from '@/lib/i18n/I18nProvider';
import { PwaRegister } from '@/components/pwa-register';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? 'https://spliteasy.app'),
  title: {
    default: 'SplitEasy — Split expenses without the awkwardness',
    template: '%s | SplitEasy',
  },
  description:
    'The elegant way to split group expenses. No more awkward conversations about who owes what.',
  keywords: ['expense splitting', 'group travel', 'trip costs', 'shared expenses'],
  authors: [{ name: 'SplitEasy' }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://spliteasy.app',
    siteName: 'SplitEasy',
    title: 'SplitEasy — Split expenses without the awkwardness',
    description:
      'The elegant way to split group expenses. No more awkward conversations about who owes what.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SplitEasy — Split expenses without the awkwardness',
    description:
      'The elegant way to split group expenses. No more awkward conversations about who owes what.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var t = localStorage.getItem('spliteasy:theme');
                  if (!t) {
                    t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                  }
                  if (t === 'dark') document.documentElement.classList.add('dark');
                  else document.documentElement.classList.remove('dark');
                  var l = localStorage.getItem('spliteasy:locale');
                  if (l === 'es' || l === 'en') document.documentElement.lang = l;
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-[100dvh] bg-[var(--bg)] text-[var(--foreground)] antialiased transition-colors duration-300">
        <ThemeProvider>
          <I18nProvider>
            <PwaRegister />
            {children}
            <Toaster
              position="bottom-right"
              offset={20}
              toastOptions={{
                style: {
                  background: 'var(--surface)',
                  color: 'var(--foreground)',
                  border: '1px solid var(--border)',
                  borderRadius: '999px',
                  backdropFilter: 'blur(20px)',
                  fontSize: '13.5px',
                  fontWeight: 600,
                  padding: '10px 16px',
                  boxShadow:
                    '0 1px 1px rgba(0, 0, 0, 0.04), 0 4px 12px rgba(0, 0, 0, 0.06), 0 12px 28px rgba(0, 0, 0, 0.04)',
                },
              }}
            />
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

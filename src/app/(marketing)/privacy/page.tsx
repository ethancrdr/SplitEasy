import { Reveal, Eyebrow } from '@/components/ui/primitives';

export default function PrivacyPage() {
  const sections = [
    {
      title: '1. Introduction',
      body: 'At SplitEasy, we believe that privacy is a fundamental right. We are committed to protecting your personal information and being transparent about how we collect, use, and share data. This Privacy Policy explains how we handle your information when you use our expense-splitting platform.',
    },
    {
      title: '2. Information We Collect',
      body: 'We collect information you provide directly to us, including: Account Information (email address, name, and profile avatar), Usage Data (how you interact with our service, features you use, and actions you take), and Cookies (small data files stored on your device to remember your preferences and maintain session state).',
    },
    {
      title: '3. How We Use Your Information',
      body: 'We use the information we collect to: operate and maintain our service, process transactions and settlements between users, improve and personalize the user experience, send important updates and service-related communications, and send marketing communications you can opt out of at any time.',
    },
    {
      title: '4. Sharing and Disclosure',
      body: 'We do not sell your personal data. We only share your information with: service providers who help us operate the platform (Supabase for authentication and database, PayPal for payment processing), law enforcement or regulators when required by law, and business transfers in the event of a merger or acquisition.',
    },
    {
      title: '5. Data Security',
      body: 'We implement industry-standard security measures to protect your data: encryption of data in transit and at rest, secure storage with access controls, and regular security reviews and updates. While we take data security seriously, we cannot guarantee 100% security. No method of transmission over the internet is completely secure.',
    },
    {
      title: '6. Data Retention',
      body: 'We retain your personal information for as long as your account is active and for up to 2 years after you delete your account. This allows us to comply with legal obligations, resolve disputes, and enforce our agreements.',
    },
    {
      title: '7. Your Rights',
      body: 'You have the following rights regarding your personal data: access (request a copy of the data we hold), correction (update or correct inaccurate data), deletion (request that we delete your account and associated data), export (receive a portable copy of your data), and opt-out (unsubscribe from marketing communications at any time). To exercise any of these rights, contact us at support@spliteasy.app.',
    },
    {
      title: '8. Cookies',
      body: 'We use essential cookies to authenticate users and maintain secure sessions, remember your preferences and settings, and enable core functionality like expense tracking and group management. You can control cookies through your browser settings, though disabling them may affect certain features of our service.',
    },
    {
      title: "9. Children's Privacy",
      body: 'SplitEasy is not intended for use by individuals under 16 years of age. We do not knowingly collect personal information from children under 16. If we become aware that we have collected data from a minor, we will take steps to delete that information promptly.',
    },
    {
      title: '10. International Data Transfers',
      body: 'SplitEasy is based in Costa Rica, and our service providers (Supabase and PayPal) operate primarily in the United States. Your information may be transferred to and processed in the USA, which may have different data protection laws than your country of residence. We ensure appropriate safeguards are in place for such transfers.',
    },
    {
      title: '11. Changes to This Policy',
      body: 'We may update this Privacy Policy from time to time. If we make material changes, we will notify you by sending an email to the address associated with your account. The updated policy will be posted on our website with a revised "Last Updated" date.',
    },
    {
      title: '12. Contact',
      body: 'If you have any questions, concerns, or requests regarding this Privacy Policy or our data practices, please contact us at support@spliteasy.app. We aim to respond to all inquiries within 30 days.',
    },
  ];

  return (
    <article>
      <Reveal>
        <Eyebrow className="mb-5">Legal</Eyebrow>
      </Reveal>
      <Reveal delay={80}>
        <h1 className="font-display text-[44px] md:text-[56px] leading-[1.0] tracking-[-0.035em] font-semibold text-[var(--foreground)] mb-3 text-balance">
          Privacy <span className="font-editorial text-[var(--primary)]">policy.</span>
        </h1>
      </Reveal>
      <Reveal delay={140}>
        <p className="text-[13.5px] font-semibold tracking-[0.16em] uppercase text-[var(--muted)] mb-12">
          Last updated · June 1, 2026
        </p>
      </Reveal>

      <div className="space-y-12">
        {sections.map((section, i) => (
          <Reveal key={section.title} delay={60 + i * 40}>
            <h2 className="font-display text-[22px] md:text-[26px] leading-[1.2] tracking-[-0.025em] font-semibold text-[#0A0B0A] mb-3">
              {section.title}
            </h2>
            <p className="text-[15.5px] leading-[1.65] text-[var(--foreground-soft)] text-pretty">
              {section.body}
            </p>
          </Reveal>
        ))}
      </div>
    </article>
  );
}

import { Reveal, Eyebrow } from '@/components/ui/primitives';

export default function TermsPage() {
  const sections = [
    {
      title: '1. Acceptance of Terms',
      body: 'By accessing and using SplitEasy, you accept and agree to be bound by the terms and provisions of this agreement. If you do not agree to abide by these terms, please do not use this service.',
    },
    {
      title: '2. Description of Service',
      body: 'SplitEasy is a platform designed to help groups of people manage and split expenses. Our service allows users to create groups, track expenses, settle balances, and manage shared costs in real-time.',
    },
    {
      title: '3. User Accounts',
      body: 'To access our service, you must create an account. You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree to notify us immediately of any unauthorized use of your account.',
    },
    {
      title: '4. Conduct and Responsibilities',
      body: 'You agree to use the service only for lawful purposes. You must not: violate any applicable laws or regulations, impersonate any person or entity, upload false or misleading information, attempt to gain unauthorized access to our systems, interfere with the proper functioning of the service, share account credentials with third parties, or use the service for fraudulent purposes.',
    },
    {
      title: '5. Intellectual Property',
      body: 'All content, features, and functionality of SplitEasy, including but not limited to text, graphics, logos, and software, are the exclusive property of SplitEasy and are protected by copyright, trademark, and other intellectual property laws.',
    },
    {
      title: '6. Subscriptions and Payments',
      body: 'SplitEasy offers a subscription service for $4.99/month. Payment is processed through PayPal on a recurring monthly basis. You authorize us to charge your PayPal account for all fees associated with your subscription. You may cancel your subscription at any time through your account settings.',
    },
    {
      title: '7. Limitation of Liability',
      body: 'To the fullest extent permitted by law, SplitEasy shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including but not limited to loss of profits, data, use, goodwill, or other intangible losses, resulting from your use of the service.',
    },
    {
      title: '8. Indemnification',
      body: 'You agree to defend, indemnify, and hold harmless SplitEasy and its affiliates, licensors, and service providers from and against any claims, liabilities, damages, judgments, awards, losses, costs, and expenses arising out of or relating to your violation of these Terms or your use of the service.',
    },
    {
      title: '9. Termination',
      body: 'We reserve the right to terminate or suspend your account at any time, without prior notice, for any reason, including but not limited to a breach of these Terms. Upon termination, your right to use the service will cease immediately.',
    },
    {
      title: '10. Changes to Terms',
      body: 'We reserve the right to modify these Terms at any time. We will provide notice of any material changes by posting the updated terms on our website and updating the "Last Updated" date. Changes will be effective 30 days after posting.',
    },
    {
      title: '11. Governing Law',
      body: 'These Terms shall be governed by and construed in accordance with the laws of Costa Rica, without regard to its conflict of law provisions. Any disputes arising from these Terms shall be resolved in the courts of Costa Rica.',
    },
    {
      title: '12. Contact Us',
      body: 'If you have any questions about these Terms, please contact us at support@spliteasy.app.',
    },
  ];

  return (
    <article>
      <Reveal>
        <Eyebrow className="mb-5">Legal</Eyebrow>
      </Reveal>
      <Reveal delay={80}>
        <h1 className="font-display text-[44px] md:text-[56px] leading-[1.0] tracking-[-0.035em] font-semibold text-[var(--foreground)] mb-3 text-balance">
          Terms of <span className="font-editorial text-[var(--primary)]">service.</span>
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
            <h2 className="font-display text-[22px] md:text-[26px] leading-[1.2] tracking-[-0.025em] font-semibold text-[var(--foreground)] mb-3">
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

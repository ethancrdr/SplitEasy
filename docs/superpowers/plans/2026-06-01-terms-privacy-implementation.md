# Terms y Privacy Pages - Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Crear las páginas de Terms of Service y Privacy Policy para SplitEasy.

**Architecture:** Dos páginas estáticas con layout compartido. El layout incluye header con logo y footer con copyright y navegación. Follow el estilo de la landing page existente (colores neutros, font-display).

**Tech Stack:** Next.js 14, TypeScript, Tailwind, App Router

---

## File Structure

```
src/app/(marketing)/
  layout.tsx          # Shared layout con header/footer
  terms/page.tsx      # Terms of Service
  privacy/page.tsx    # Privacy Policy
```

---

## Task 1: Create Marketing Layout

**Files:**
- Create: `src/app/(marketing)/layout.tsx`

- [ ] **Step 1: Create the marketing layout file**

```tsx
import Link from 'next/link';

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#F6F8F7]">
      <header className="py-6 px-6">
        <div className="mx-auto max-w-4xl flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1FC9A0]">
              <svg className="h-4 w-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 8h11l-3-3M17 16H6l3 3" />
              </svg>
            </div>
            <span className="text-lg font-semibold text-[#1E2B28]">SplitEasy</span>
          </Link>
          <nav className="flex items-center gap-6">
            <Link href="/terms" className="text-sm text-[#8A9994] hover:text-[#1E2B28] transition-colors">
              Terms
            </Link>
            <Link href="/privacy" className="text-sm text-[#8A9994] hover:text-[#1E2B28] transition-colors">
              Privacy
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-12">
        {children}
      </main>

      <footer className="py-8 px-6 border-t border-[#EAEFED]">
        <div className="mx-auto max-w-4xl flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-[#8A9994]">
            © 2024 SplitEasy. All rights reserved.
          </p>
          <nav className="flex items-center gap-6">
            <Link href="/terms" className="text-sm text-[#8A9994] hover:text-[#1E2B28] transition-colors">
              Terms
            </Link>
            <Link href="/privacy" className="text-sm text-[#8A9994] hover:text-[#1E2B28] transition-colors">
              Privacy
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
```

---

## Task 2: Create Terms of Service Page

**Files:**
- Create: `src/app/(marketing)/terms/page.tsx`

- [ ] **Step 1: Create the Terms of Service page**

```tsx
export default function TermsPage() {
  return (
    <article className="prose prose-sm max-w-none">
      <h1 className="font-display text-3xl font-semibold text-[#1E2B28] mb-8">
        Terms of Service
      </h1>
      <p className="text-[#8A9994] mb-8">Last updated: June 1, 2026</p>

      <section className="mb-8">
        <h2 className="font-display text-xl font-semibold text-[#1E2B28] mb-4">1. Acceptance of Terms</h2>
        <p className="text-[#1E2B28]/70 leading-relaxed">
          By accessing and using SplitEasy, you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by these terms, please do not use this service.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="font-display text-xl font-semibold text-[#1E2B28] mb-4">2. Description of Service</h2>
        <p className="text-[#1E2B28]/70 leading-relaxed">
          SplitEasy is a platform designed to help groups manage and split expenses. Our service allows users to create trips, add expenses, track balances, and settle debts among group members.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="font-display text-xl font-semibold text-[#1E2B28] mb-4">3. User Accounts</h2>
        <p className="text-[#1E2B28]/70 leading-relaxed">
          To access certain features, you must create an account. You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree to notify us immediately of any unauthorized use of your account.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="font-display text-xl font-semibold text-[#1E2B28] mb-4">4. Conduct and Responsibilities</h2>
        <p className="text-[#1E2B28]/70 leading-relaxed mb-4">
          You agree to use the service only for lawful purposes. You must not:
        </p>
        <ul className="list-disc pl-6 text-[#1E2B28]/70 space-y-2">
          <li>Use the service in any way that violates applicable laws or regulations</li>
          <li>Submit false or misleading information</li>
          <li>Interfere with the proper functioning of the service</li>
          <li>Attempt to gain unauthorized access to any part of the service</li>
        </ul>
      </section>

      <section className="mb-8">
        <h2 className="font-display text-xl font-semibold text-[#1E2B28] mb-4">5. Intellectual Property</h2>
        <p className="text-[#1E2B28]/70 leading-relaxed">
          The service and its original content, features, and functionality are owned by SplitEasy and are protected by international copyright, trademark, and other intellectual property laws.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="font-display text-xl font-semibold text-[#1E2B28] mb-4">6. Subscriptions and Payments</h2>
        <p className="text-[#1E2B28]/70 leading-relaxed mb-4">
          SplitEasy offers a Pro subscription for $4.99/month. Payment is processed through PayPal. By subscribing, you authorize us to charge your payment method on a recurring monthly basis until you cancel your subscription.
        </p>
        <p className="text-[#1E2B28]/70 leading-relaxed">
          You may cancel your subscription at any time through your account settings. Refunds are provided at our sole discretion.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="font-display text-xl font-semibold text-[#1E2B28] mb-4">7. Limitation of Liability</h2>
        <p className="text-[#1E2B28]/70 leading-relaxed">
          In no event shall SplitEasy be liable for any indirect, incidental, special, consequential, or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from your use of the service.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="font-display text-xl font-semibold text-[#1E2B28] mb-4">8. Indemnification</h2>
        <p className="text-[#1E2B28]/70 leading-relaxed">
          You agree to defend, indemnify, and hold harmless SplitEasy and its affiliates, licensors, and service providers from and against any claims, liabilities, damages, judgments, awards, losses, costs, and expenses arising out of or relating to your use of the service.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="font-display text-xl font-semibold text-[#1E2B28] mb-4">9. Termination</h2>
        <p className="text-[#1E2B28]/70 leading-relaxed">
          We reserve the right to terminate or suspend your account at our sole discretion, without prior notice, for any reason, including but not limited to breach of these Terms.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="font-display text-xl font-semibold text-[#1E2B28] mb-4">10. Changes to Terms</h2>
        <p className="text-[#1E2B28]/70 leading-relaxed">
          We reserve the right to modify these terms at any time. We will provide notice of significant changes via email or through the service. Your continued use of the service after such modifications constitutes acceptance of the updated terms.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="font-display text-xl font-semibold text-[#1E2B28] mb-4">11. Governing Law</h2>
        <p className="text-[#1E2B28]/70 leading-relaxed">
          These terms shall be governed by and construed in accordance with the laws of Costa Rica, without regard to its conflict of law provisions.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="font-display text-xl font-semibold text-[#1E2B28] mb-4">12. Contact Us</h2>
        <p className="text-[#1E2B28]/70 leading-relaxed">
          If you have any questions about these Terms, please contact us at support@spliteasy.app.
        </p>
      </section>
    </article>
  );
}
```

---

## Task 3: Create Privacy Policy Page

**Files:**
- Create: `src/app/(marketing)/privacy/page.tsx`

- [ ] **Step 1: Create the Privacy Policy page**

```tsx
export default function PrivacyPage() {
  return (
    <article className="prose prose-sm max-w-none">
      <h1 className="font-display text-3xl font-semibold text-[#1E2B28] mb-8">
        Privacy Policy
      </h1>
      <p className="text-[#8A9994] mb-8">Last updated: June 1, 2026</p>

      <section className="mb-8">
        <h2 className="font-display text-xl font-semibold text-[#1E2B28] mb-4">1. Introduction</h2>
        <p className="text-[#1E2B28]/70 leading-relaxed">
          SplitEasy is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our service.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="font-display text-xl font-semibold text-[#1E2B28] mb-4">2. Information We Collect</h2>
        <p className="text-[#1E2B28]/70 leading-relaxed mb-4">
          We collect the following types of information:
        </p>
        <h3 className="font-semibold text-[#1E2B28] mb-2">Account Information</h3>
        <p className="text-[#1E2B28]/70 leading-relaxed mb-4">
          When you create an account, we collect your email address, full name, and profile picture (if you use Google OAuth).
        </p>
        <h3 className="font-semibold text-[#1E2B28] mb-2">Usage Data</h3>
        <p className="text-[#1E2B28]/70 leading-relaxed mb-4">
          We collect information about how you use SplitEasy, including your trips, expenses, settlements, and other activities.
        </p>
        <h3 className="font-semibold text-[#1E2B28] mb-2">Cookies</h3>
        <p className="text-[#1E2B28]/70 leading-relaxed">
          We use cookies and similar tracking technologies to maintain session state and improve your experience.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="font-display text-xl font-semibold text-[#1E2B28] mb-4">3. How We Use Your Information</h2>
        <p className="text-[#1E2B28]/70 leading-relaxed mb-4">
          We use the information we collect to:
        </p>
        <ul className="list-disc pl-6 text-[#1E2B28]/70 space-y-2">
          <li>Operate and maintain the service</li>
          <li>Process transactions and send related information</li>
          <li>Send you technical notices and support messages</li>
          <li>Respond to your comments and questions</li>
          <li>Monitor and improve our service</li>
        </ul>
      </section>

      <section className="mb-8">
        <h2 className="font-display text-xl font-semibold text-[#1E2B28] mb-4">4. Sharing and Disclosure</h2>
        <p className="text-[#1E2B28]/70 leading-relaxed">
          We do not sell your personal information. We may share information with service providers who assist us in operating our service, such as Supabase (our database provider) and PayPal (our payment processor). These providers are obligated to protect your information.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="font-display text-xl font-semibold text-[#1E2B28] mb-4">5. Data Security</h2>
        <p className="text-[#1E2B28]/70 leading-relaxed">
          We implement appropriate technical and organizational measures to protect your personal information, including encryption and secure data storage. However, no method of transmission over the Internet is 100% secure.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="font-display text-xl font-semibold text-[#1E2B28] mb-4">6. Data Retention</h2>
        <p className="text-[#1E2B28]/70 leading-relaxed">
          We retain your personal information for as long as your account is active and for up to 2 years after you delete your account. We may retain certain information for longer periods as required by law.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="font-display text-xl font-semibold text-[#1E2B28] mb-4">7. Your Rights</h2>
        <p className="text-[#1E2B28]/70 leading-relaxed mb-4">
          You have the right to:
        </p>
        <ul className="list-disc pl-6 text-[#1E2B28]/70 space-y-2">
          <li>Access the personal information we hold about you</li>
          <li>Correct inaccurate or incomplete information</li>
          <li>Delete your personal information</li>
          <li>Export your data in a portable format</li>
          <li>Opt out of marketing communications</li>
        </ul>
      </section>

      <section className="mb-8">
        <h2 className="font-display text-xl font-semibold text-[#1E2B28] mb-4">8. Cookies</h2>
        <p className="text-[#1E2B28]/70 leading-relaxed mb-4">
          We use essential cookies for authentication and session management. You can control cookie preferences through your browser settings.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="font-display text-xl font-semibold text-[#1E2B28] mb-4">9. Children's Privacy</h2>
        <p className="text-[#1E2B28]/70 leading-relaxed">
          Our service is not intended for children under 16 years of age. We do not knowingly collect personal information from children under 16.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="font-display text-xl font-semibold text-[#1E2B28] mb-4">10. International Data Transfers</h2>
        <p className="text-[#1E2B28]/70 leading-relaxed">
          Your information may be transferred to and processed in countries other than Costa Rica. When we transfer data internationally, we ensure appropriate safeguards are in place.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="font-display text-xl font-semibold text-[#1E2B28] mb-4">11. Changes to This Policy</h2>
        <p className="text-[#1E2B28]/70 leading-relaxed">
          We may update this Privacy Policy from time to time. We will notify you of significant changes via email or by posting a notice on our service.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="font-display text-xl font-semibold text-[#1E2B28] mb-4">12. Contact</h2>
        <p className="text-[#1E2B28]/70 leading-relaxed">
          If you have any questions about this Privacy Policy, please contact us at support@spliteasy.app.
        </p>
      </section>
    </article>
  );
}
```

---

## Task 4: Verify Links

**Files:**
- Modify: `src/app/page.tsx:578-603` (footer, ya existen los links)

- [ ] **Step 1: Verify the landing page footer has correct links**

El footer en `src/app/page.tsx` líneas 588-594 ya tiene:
```tsx
<Link href="/privacy" className="text-sm text-white/60 hover:text-white transition-colors">
  Privacy
</Link>
<Link href="/terms" className="text-sm text-white/60 hover:text-white transition-colors">
  Terms
</Link>
```

Links verificados, no se requiere ningún cambio.

- [ ] **Step 2: Verify the signup page has correct links**

En `src/app/(auth)/signup/page.tsx` líneas 159-163 ya tiene los links a `/terms` y `/privacy`. Verificados.

---

## Verification

After implementing, verify:
1. Navigate to `/terms` - should show Terms of Service page with all 12 sections
2. Navigate to `/privacy` - should show Privacy Policy page with all 12 sections
3. Click logo in header - should navigate to home
4. Click Terms/Privacy links in footer/header - should navigate correctly
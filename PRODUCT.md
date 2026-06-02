# Product

## Register

product

## Users

Casual groups splitting everyday expenses: friends on a weekend trip, roommates sharing groceries, colleagues dividing a dinner check. They are not tracking a business budget; they are settling social debts quickly and without awkwardness. The context is informal, often mobile (splitting a bill at the restaurant table), and the emotional undertone is "I don't want this to be awkward" — so the UI must feel frictionless, even delightful.

## Product Purpose

SplitEasy settles group expenses so people don't have to. The primary job: add an expense in under 10 seconds, see who owes what instantly, settle up with one tap. Success means the group never has to have an awkward "you still owe me" conversation.

## Brand Personality

Refined. Calm, confident, sophisticated — like a premium wallet or a well-designed travel app. Not playful, not corporate. The kind of tool that feels like it was made by people who travel and split costs often, and got every detail right. Voice is measured, never salesy. The product disappears into the task.

## Anti-references

- Not Venmo — too playful, too much social friction, too "let's make finance cute"
- Not Splitwise — utilitarian, spreadsheet-feel, zero warmth
- Not a bank app — cold, institutional, intimidating for casual use
- Not generic SaaS — no teal-on-white dashboards, no startup-purple gradients, no "empower your team"
- Not dark-mode-by-default tech UI — not terminal-native, not "we built this at 2am"
- No AI slop aesthetic — no large rounded corners (24px+), no gradient text, no ghost cards (border + wide shadow), no hand-drawn sketchy illustrations, no numbered eyebrow sections

## Design Principles

Frictionless by default. Every action should require fewer taps than the user expects. Adding an expense is one tap from the dashboard. Settling a debt is one tap from the balance screen. If a flow requires explanation, simplify it.

Social debts need social grace. Money between friends is sensitive. The UI should never make someone feel "behind" or calculate embarrassingly large balances. Settlements feel like splitting a check, not debt collection.

Premium means not having to think. Good design means the interface anticipates. The right amounts are pre-filled. The right person is selected. The right currency is remembered. The user should feel like the app knows them.

Speed is a feature. Loading states are never spinners in the middle of content. Skeleton states keep the page alive. Optimistic updates mean the app responds instantly. A fast-feeling app is a trusted app.

Respect the group. Multiple people are in the same trip. The UI should feel cohesive and shared, not per-user personal. Avatars, activity feeds, and settled/unsettled indicators make the group visible.

## Accessibility & Inclusion

- WCAG 2.1 AA minimum
- All interactive elements keyboard-navigable
- Focus rings visible and styled to match the theme
- Reduced motion respected on all animations
- Color-blind safe: status colors not the only differentiator (always paired with labels/icons)
- Touch targets minimum 44px on mobile
- Semantic HTML throughout; no div-soup

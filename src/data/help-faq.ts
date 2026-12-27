// Help centre questions. The copy is approved (2026-11-14) and is the single
// source for /help/ and its FAQPage structured data. Keep the wording as is.

export interface HelpQuestion {
  /** Stable anchor: the slug of the question. */
  id: string;
  question: string;
  answer: string;
}

export interface HelpSection {
  id: string;
  title: string;
  questions: HelpQuestion[];
}

/** Slug used for the question anchors, e.g. `can-i-get-a-refund`. */
export function helpId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const q = (question: string, answer: string): HelpQuestion => ({
  id: helpId(question),
  question,
  answer,
});

export const helpSections: HelpSection[] = [
  {
    id: 'getting-started',
    title: 'Getting started',
    questions: [
      q(
        'Do I need an account to learn?',
        'No. The free courses (Intro to SQL, Introduction to Python, Introduction to R, Data Wrangling with dplyr, Data Viz with ggplot2) and the first three lessons (0–2) of every paid course work without an account. You need an account only to buy a pass.',
      ),
      q(
        'Do I need to install anything?',
        'No. You write and run code in your browser. The courses work in any modern browser and work best on a tablet, laptop or desktop.',
      ),
      q(
        'Is my progress saved?',
        'Yes, in your browser on that device. If you clear your browser data or switch devices, it starts fresh. Pass holders get their progress synced to their account across devices. The code you type is saved only in the browser where you type it.',
      ),
      q(
        'How do I sign in to my account?',
        'You sign in with a one-time email code or with Google. We do not store passwords.',
      ),
    ],
  },
  {
    id: 'passes-and-prices',
    title: 'Passes and prices',
    questions: [
      q(
        'What can I buy?',
        'A prepaid pass that unlocks all paid courses: 1 month (30 days), 3 months (90 days) or 12 months (365 days). Get course news by email. We\'ll also tell you when paid courses open.',
      ),
      q(
        'How much does it cost?',
        'India: ₹299 / ₹629 / ₹1,299. Outside India: US$12 / US$29 / US$79. These are launch prices, offered one time only; prices go up once, after all 16 SQL with Python courses and their certificate are open, and no sooner than 90 days after paid courses open. We give 30 days\' notice.',
      ),
      q(
        'Does my pass renew automatically?',
        'No. Passes are prepaid and never renew on their own. We email you before your pass ends: 5 and 1 days before for a 1-month pass (30 days); 14 and 3 days before for a 3-month pass (90 days); 30 and 7 days before for a 12-month pass (365 days).',
      ),
      q(
        'Can I buy again before my pass ends?',
        'Yes. The new period starts after your current end date, so no days are lost, up to 24 months (730 days) of future access.',
      ),
      q(
        'Who can buy a pass?',
        'Accounts and purchases are for people aged 18 or older. Learners under 18 can use the free courses without an account.',
      ),
      q(
        'When does my pass start, and when does it end?',
        'Your first pass starts when payment is confirmed, as shown on your receipt. Paid access lasts 30 days on a 1-month pass, 90 days on a 3-month pass, or 365 days on a 12-month pass, and ends on your pass\'s end date if you do not buy another pass. We also email you when your pass expires.',
      ),
      q(
        'How do I cancel my pass?',
        'You do not need to cancel anything because every pass is a prepaid, one-time payment with no automatic renewal. If you do not buy another pass, your paid access ends on your pass\'s end date.',
      ),
      q(
        'Can I upgrade to a longer pass and get credit for my current pass?',
        'There is no upgrade credit. If you buy another pass before your current pass ends, the new period starts after your current end date, up to 24 months (730 days) of future access, so you lose no days.',
      ),
      q(
        'What happens to my progress after my pass ends?',
        'Your progress is kept after your pass ends. Free courses and free lessons stay free for you.',
      ),
    ],
  },
  {
    id: 'payments',
    title: 'Payments',
    questions: [
      q(
        'How do I pay?',
        'In India, payments go through Razorpay. Outside India, payments are handled by our merchant of record, whose terms also apply and who issues your receipt.',
      ),
      q(
        'My payment failed or I was charged twice.',
        'Write to support@rsquaredacademy.com with the date, amount and the email you used. A duplicate charge is always refunded.',
      ),
      q(
        "I paid, but I can't see my pass.",
        [
          'Wait a few minutes, then reload the page. A pass normally opens within a few minutes of the payment.',
          "Check that you're signed in with the email address you used when you bought the pass. It belongs to that account, on every device.",
          "Please don't pay a second time.",
          "Write to us if it's still locked after 30 minutes: support@rsquaredacademy.com or WhatsApp +91 63617 50386, with your account's email address, the date and the payment number from your receipt. We normally fix it within one business day, and we reply within 2 business days at the latest.",
          "If we can't open a pass with your payment, we refund it in full, within 7 days of the payment. You don't need to ask.",
        ].join('\n\n'),
      ),
    ],
  },
  {
    id: 'refunds',
    title: 'Refunds',
    questions: [
      q(
        'Can I get a refund on a 1-month pass?',
        'A 1-month pass (30 days) has no refunds, except a duplicate charge or a technical problem we can\'t fix. If your payment reaches us but we can\'t open your pass with it, we refund the full amount, for any pass, within 7 days of the payment. You don\'t need to ask. For a duplicate charge or a technical problem, email support@rsquaredacademy.com from your account email with the payment id. We reply within 2 business days.',
      ),
      q(
        'Can I get a refund on a 3-month pass?',
        'You can get a full refund on a 3-month pass (90 days) within 14 days of payment if you have completed less than 20% of the released paid lessons, excluding free-preview lessons. If you had a pass before, only lessons you finish after the new payment count. After 14 days or 20% completion, we only refund for duplicate charges, failed access we cannot fix within 7 days, or where the law in your country gives you a right to a refund. Email support@rsquaredacademy.com from your account email with your account email and payment ID, and we reply within 2 business days.',
      ),
      q(
        'Can I get a refund on a 12-month pass?',
        'You can get a full refund on a 12-month pass (365 days) within 14 days of payment if you have completed less than 20% of the released paid lessons, excluding free-preview lessons. If you had a pass before, only lessons you finish after the new payment count. After 14 days or 20% completion, we only refund for duplicate charges, failed access we cannot fix within 7 days, or where the law in your country gives you a right to a refund. Email support@rsquaredacademy.com from your account email with your account email and payment ID, and we reply within 2 business days.',
      ),
      q(
        'How long does a refund take, and where does the money go?',
        'Your approved refund goes back to your original payment method through our payment provider. It normally reaches you within 5 to 7 business days of approval, depending on your bank.',
      ),
      q(
        'What happens to my later passes if one pass is refunded?',
        'Your refunded pass is removed from your access schedule. Any later passes you bought move earlier, and your paid access ends if no valid pass remains.',
      ),
    ],
  },
  {
    id: 'help-and-problems',
    title: 'Help and problems',
    questions: [
      q(
        'Something in a lesson looks wrong or confusing.',
        'Open the Feedback menu at the top of the lesson page and choose "Report a problem". It takes a minute and tells us exactly which page you were on.',
      ),
      q(
        "The app won't load or R won't start.",
        'Check Service status (status.rsquaredacademy.com). If everything is up, try a recent version of Chrome, Edge, Firefox or Safari, then write to support@ with your browser and device.',
      ),
      q(
        'How do I contact you?',
        'support@rsquaredacademy.com, or +91 63617 50386 (WhatsApp). We reply within 2 business days.',
      ),
    ],
  },
  {
    id: 'privacy',
    title: 'Privacy',
    questions: [
      q(
        'What do you collect?',
        'Without an account: lesson progress stored in your browser, and analytics only if you accept cookies. With an account: your email, purchases and (for pass holders) synced progress. Full details: rsquaredacademy.com/privacy/.',
      ),
      q(
        'How do I delete my account and my data?',
        'You can ask us to delete your account at any time by emailing support@rsquaredacademy.com with "Privacy" in the subject line and describing the data involved. We reply within 30 days. When your account is deleted, we delete or anonymize your data within 30 days, except records we must keep for tax or legal reasons.',
      ),
    ],
  },
];

/** Anchor of the Refunds section, linked from Pricing (the general refund
 * answer was replaced by the per-pass answers, Aravind 2026-12-23). */
export const refundQuestionId = 'refunds';

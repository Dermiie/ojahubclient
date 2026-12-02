import {
  MessageSquareText,
  ShieldCheck,
  FileText,
  Truck,
  Tag,
  type LucideIcon,
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/* Support contact details – replace the placeholders with real values */
/* ------------------------------------------------------------------ */
export const SUPPORT_CONTACT = {
  // International format, digits only (no +, spaces or dashes)
  whatsappNumber: '234XXXXXXXXXX',
  whatsappMessage: 'Hello OjaHub, I need help with...',
  supportHours: 'Mon-Sat, 9am-5pm', // e.g. "Mon–Sat, 8am–6pm"
  phoneDisplay: '0800 000 0000', // e.g. "0800 000 0000"
  phoneHref: 'tel:+234XXXXXXXXXX',
  termsPath: '/terms',
  privacyPath: '/privacy',
};

export const whatsappUrl = `https://wa.me/${
  SUPPORT_CONTACT.whatsappNumber
}?text=${encodeURIComponent(SUPPORT_CONTACT.whatsappMessage)}`;

/* ------------------------------ Topics ------------------------------ */
export type HelpTopic = {
  slug: string; // is used as the article slug: /support/:slug... picks it for the URL
  title: string;
  description: string;
  icon: LucideIcon;
};

export const helpTopics: HelpTopic[] = [
  {
    slug: 'getting-started',
    title: 'Getting started',
    description: 'Set up your shop, add stock, send a first invoice',
    icon: MessageSquareText,
  },
  {
    slug: 'payment-and-fake-alerts',
    title: 'Payment and fake alerts',
    description: 'How one-time account confirm every transfer',
    icon: ShieldCheck,
  },
  {
    slug: 'invoices-and-credit',
    title: 'Invoices and credit',
    description: 'Part payments and “book me down”',
    icon: FileText,
  },
  {
    slug: 'stock-and-transfers',
    title: 'Stock and transfers',
    description: 'Locations, moving stock, low-stock alerts',
    icon: Truck,
  },
  {
    slug: 'billing-and-plans',
    title: 'Billing and plans',
    description: 'Renewing, changing plan, receipts',
    icon: Tag,
  },
];

/* ----------------------------- Articles ----------------------------- */
export type HelpArticle = {
  slug: string;
  topic: string; // text shown in the green chip
  title: string;
  intro: string;
  steps?: string[]; // rendered as a numbered list
  warning?: { title: string; body: string };
};

// Only articles that have real content go here. Topics without an
// article show a friendly "coming soon" state, so nothing breaks.
// Later, swap this object for an API call (e.g. GET /help/articles/:slug).
export const helpArticles: Record<string, HelpArticle> = {
  'payment-and-fake-alerts': {
    slug: 'payment-and-fake-alerts',
    topic: 'Payment and fake alerts',
    title: 'How OjaHub stops fake transfer alerts',
    intro:
      'Every invoice gets its own bank account number. When your customer pays into it, the bank tells OjaHub directly, so you never need to check a screenshot or wait for an SMS alert.',
    steps: [
      'Send the invoice on WhatsApp.',
      'Your customer opens the link and sees a one-time account number.',
      'They transfer from their bank app.',
      'OjaHub confirms it and marks the invoice “Paid”. You get a notification.',
    ],
    warning: {
      title: 'If a customer shows you an alert screenshot',
      body: 'but the invoice still says “Waiting”, the money has not arrived. Don’t release goods yet.',
    },
  },
};

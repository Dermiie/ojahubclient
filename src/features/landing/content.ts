// [TAXES] All the words and links of the Home page in one place (copy from the Figma Home frames).
// Change text here, not inside the components.

// where the buttons go (these routes already exist in routes/index.tsx)
export const LINKS = {
  home: '/',
  signIn: '/auth/login',
  startTrial: '/auth/register',
  about: '/about-us',
  contact: '/contact-us',
} as const;

// the top menu. `id` is the id of the section the link scrolls to.
export const NAV_LINKS = [
  { label: 'Product', id: 'product' },
  { label: 'How it works', id: 'how-it-works' },
  { label: 'Pricing', id: 'pricing' },
  { label: 'About us', id: 'about', to: LINKS.about },
  { label: 'Contact', id: 'contact', to: LINKS.contact },
] as const;

// smooth scroll to a section (sections have scroll-mt so the sticky menu does not cover them)
export function scrollToSection(id: string) {
  document
    .getElementById(id)
    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// "Built for the way your oja trades" photos
export const MARKETS = [
  {
    id: 'balogun',
    name: 'Balogun',
    place: 'Lagos',
    detail: 'Lagos. Fabrics and lace',
  },
  { id: 'alaba', name: 'Alaba', place: 'Lagos', detail: 'Lagos. Electronics' },
  {
    id: 'ariaria',
    name: 'Ariaria',
    place: 'Aba',
    detail: 'Aba. Shoes and bags',
  },
  {
    id: 'kantin-kwari',
    name: 'Kantin Kwari',
    place: 'Kano',
    detail: 'Kano. Textiles',
  },
  {
    id: 'tejuosho',
    name: 'Tejuosho',
    place: 'Lagos',
    detail: 'Lagos. Electronics',
  },
] as const;

// the four steps
export const STEPS = [
  {
    title: 'Add your stock',
    text: 'Products, wholesale prices and where they’re kept. About five minutes.',
  },
  {
    title: 'Send the invoice on WhatsApp',
    text: 'Pick the customer and items. Their price tier applies itself.',
  },
  {
    title: 'Your customer pays by transfer',
    text: 'They see a one-time account number made for that invoice only.',
  },
  {
    title: 'OjaHub confirms it',
    text: 'The invoice is marked paid, you get a notification, and stock updates.',
  },
] as const;

// the green "one shop or five markets" numbers
export const LEDGER_STATS = [
  { value: 1, prefix: '', label: 'Bank account number for every invoice' },
  { value: 7, prefix: '', label: 'Days to try everything free' },
  { value: 5000, prefix: '₦', label: 'A month after that, every feature' },
  { value: 0, prefix: '', label: 'Screenshots needed to confirm a payment' },
] as const;

// pricing plans
export const PLANS = [
  {
    id: 'monthly',
    name: 'Monthly',
    amount: 5000,
    unit: '/ per month',
    note: 'Pay as you go, cancel anytime',
    featured: false,
  },
  {
    id: 'yearly',
    name: 'Yearly',
    amount: 48000,
    unit: '/ per year',
    note: '₦4,000 a month saves ₦12,000 a year.',
    featured: true,
  },
  {
    id: 'six-months',
    name: '6 months',
    amount: 27000,
    unit: '/ every 6 months',
    note: '₦4,500 a month',
    featured: false,
  },
] as const;

// FAQ (the answer to the first question is from the Figma mobile frame; the others are
// short drafts written from the rest of the page - please review them)
export const FAQS = [
  {
    q: 'How does OjaHub stop fake alerts?',
    a: 'Each invoice gets its own one-time bank account number. When your customer pays into it, the bank tells OjaHub directly and the invoice shows paid. A screenshot can’t do that, so only release goods when OjaHub says paid.',
  },
  {
    q: 'Do my customers need to download an app?',
    a: 'No. They get a WhatsApp message with a link, see the invoice and the one-time account number, and pay by transfer. No sign-up and no download.',
  },
  {
    q: 'What happens after the free trial?',
    a: 'You pick a plan: ₦5,000 monthly, ₦27,000 for six months or ₦48,000 for a year. Every feature is included on every plan.',
  },
  {
    q: 'Can I record cash or POS payments?',
    a: 'Yes. Cash and card sales are recorded on the invoice too, so your daily totals and customer balances stay right.',
  },
  {
    q: 'Does OjaHub work without data?',
    a: 'Yes. You can record sales on your phone while offline. They sync on their own when you’re back online.',
  },
] as const;

// footer columns
export const FOOTER_COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'Product tour', id: 'product' },
      { label: 'How it works', id: 'how-it-works' },
      { label: 'Pricing', id: 'pricing' },
      { label: 'Sign in', to: LINKS.signIn },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About us', id: 'about', to: LINKS.about },
      { label: 'FAQ', id: 'faq' },
      { label: 'Connect', id: 'contact', to: LINKS.contact },
    ],
  },
  {
    title: 'Legal',
    // TODO: point these to the real pages when they exist
    links: [
      { label: 'Terms of service', href: '#' },
      { label: 'Privacy policy', href: '#' },
    ],
  },
] as const;

import type { Faq } from './features.ts';

export const homeFaq: Faq[] = [
  { q: 'Who is SpalonSoft for?', a: 'Hair salons, spas, medspas, nail and beauty bars, barbershops, and chains or franchises with one or many branches, in any country.' },
  { q: 'Does it work in my country?', a: 'Countries, currencies, tax systems, languages and payment providers are configuration, not custom code. Read the Global page for what is supported at launch.' },
  { q: 'Do my clients get their own app?', a: 'Yes. Your clients book in a branded web app on your own address that they can install to their home screen, with no app store needed.' },
  { q: 'Can I move my data from my current software?', a: 'Yes. We import clients, services, staff and future appointments from your current system. Talk to us during your demo about what you use today.' },
  { q: 'Is there a free trial?', a: 'Yes. Start a free trial and we will help you set up your first branch.', placeholder: 'trial length and terms' },
  { q: 'How is my data protected?', a: 'Each business’s data is isolated at the database level, sensitive fields are encrypted, and every change is audited. See Security & compliance for details.' },
];

export const pricingFaq: Faq[] = [
  { q: 'How is pricing calculated?', a: 'Plans are priced per branch per month. Annual billing is charged for ten months and covers twelve.' },
  { q: 'Which currency will I be billed in?', a: 'We show prices in your region’s currency where we can. You can switch the currency on this page, and your invoice uses the currency agreed at signup.' },
  { q: 'Are taxes included?', a: 'Prices exclude taxes. GST, VAT or sales tax is added on your invoice according to your country.' },
  { q: 'What happens when I use up messaging credits?', a: 'You can top up SMS, WhatsApp and email credits at any time, or we bill overage at the rate shown in your plan.' },
  { q: 'Can I change plans later?', a: 'Yes. Upgrade at any time; downgrades apply from your next billing period.' },
];

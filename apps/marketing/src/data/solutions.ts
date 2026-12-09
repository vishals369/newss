import type { IconName } from './icons.ts';
import type { Faq } from './features.ts';

export interface Solution {
  slug: string;
  name: string;
  summary: string;
  icon: IconName;
  title: string;
  description: string;
  headline: string;
  intro: string;
  challenges: { title: string; body: string }[];
  features: string[];
  faq: Faq[];
}

export const solutions: Solution[] = [
  {
    slug: 'hair-salons',
    name: 'Hair salons',
    summary: 'Colour formulas, processing time and rebooking built in.',
    icon: 'scissors',
    title: 'Salon software for hair salons',
    description: 'Hair salon software with processing-time scheduling, colour formulas, rebooking prompts, retail and commissions.',
    headline: 'Software that keeps your chairs full and your colour formulas safe',
    intro: 'Hair services have gaps, overlaps and formulas that matter. SpalonSoft schedules processing time, remembers every formula and nudges clients to rebook before they drift.',
    challenges: [
      { title: 'Processing time wastes chair time', body: 'Book another client during a colour’s processing time without double-booking the stylist for the finishing step.' },
      { title: 'Formulas get lost', body: 'Formulas and before-and-after photos live on the client profile, visible at every branch.' },
      { title: 'Clients drift between visits', body: 'Rebooking prompts at checkout and Action Board reminders for clients who are due.' },
    ],
    features: ['appointments-calendar', 'clients-crm', 'staff-payroll-commissions', 'marketing-loyalty'],
    faq: [{ q: 'Can assistants be booked alongside a senior stylist?', a: 'Yes. Services can need more than one staff member, and assistant commission splits are supported.' }],
  },
  {
    slug: 'spas',
    name: 'Spas',
    summary: 'Rooms, equipment, packages and couples bookings.',
    icon: 'lotus',
    title: 'Spa management software',
    description: 'Spa software for room and equipment scheduling, couples and group bookings, packages, memberships and gift cards.',
    headline: 'Rooms, therapists and packages in perfect step',
    intro: 'A spa sells time in rooms as much as time with therapists. SpalonSoft books both together, handles couples and group bookings, and sells packages, memberships and gift cards.',
    challenges: [
      { title: 'Rooms are the bottleneck', body: 'Rooms and equipment are part of every booking, so you never sell a slot you cannot deliver.' },
      { title: 'Couples and groups are fiddly', body: 'Book parallel services for two or more guests in one go.' },
      { title: 'Prepaid revenue is hard to track', body: 'Package redemption and gift card liability reports show exactly what is owed.' },
    ],
    features: ['appointments-calendar', 'memberships-packages', 'client-booking-app', 'point-of-sale-payments'],
    faq: [{ q: 'Can I sell gift cards online?', a: 'Yes, from your branded client booking app as well as at the front desk.' }],
  },
  {
    slug: 'medspas',
    name: 'Medspas',
    summary: 'Consultation forms, SOAP notes, consents and encrypted health data.',
    icon: 'syringe',
    title: 'Medspa software',
    description: 'Medspa software with intake and consultation forms, SOAP notes, e-signed consents and field-level encryption for health data.',
    headline: 'Clinical records and consents handled with the care they need',
    intro: 'Medspas need clinical-grade records next to a smooth booking experience. Forms, SOAP notes and consents are signed digitally, and health data is encrypted and access-logged.',
    challenges: [
      { title: 'Paper forms and scanned consents', body: 'Digital intake and consultation forms with e-signature, stored on the client profile.' },
      { title: 'Sensitive data needs protecting', body: 'Health answers, allergies and treatment notes are encrypted at field level with restricted permissions.' },
      { title: 'Treatments need photos and follow-ups', body: 'Before-and-after photos with consent, and journeys that book the follow-up.' },
    ],
    features: ['clients-crm', 'appointments-calendar', 'memberships-packages', 'reports-analytics'],
    faq: [{ q: 'Is SpalonSoft HIPAA compliant?', a: 'Confirm your compliance position for US healthcare before launch and state it here.', placeholder: 'HIPAA position' }],
  },
  {
    slug: 'nail-beauty-bars',
    name: 'Nail & beauty bars',
    summary: 'Fast checkout, walk-ins, waitlists and loyalty.',
    icon: 'nail',
    title: 'Software for nail salons and beauty bars',
    description: 'Nail salon and beauty bar software with walk-ins, waitlists, quick checkout, tips and loyalty.',
    headline: 'Built for quick services and busy walk-in days',
    intro: 'Short services and walk-ins need a fast front desk. Add walk-ins to the queue, check out in seconds with tips, and reward regulars with points.',
    challenges: [
      { title: 'Walk-ins and queues', body: 'A waitlist and virtual queue that fills gaps as soon as they open.' },
      { title: 'Lots of small tickets', body: 'Quick checkout with split payments and tips shared between staff.' },
      { title: 'Regulars deserve rewards', body: 'Points, tiers and birthday rewards that bring clients back.' },
    ],
    features: ['appointments-calendar', 'point-of-sale-payments', 'marketing-loyalty', 'client-booking-app'],
    faq: [{ q: 'Can clients join a waitlist online?', a: 'Yes. Clients can join the waitlist from the booking app and are notified when a slot opens.' }],
  },
  {
    slug: 'barbershops',
    name: 'Barbershops',
    summary: 'Online booking, a walk-in queue and commission payouts.',
    icon: 'razor',
    title: 'Barbershop software',
    description: 'Barbershop booking software with a walk-in queue, quick checkout, tips, commissions and a branded booking app.',
    headline: 'Booked chairs, a short queue and fair payouts',
    intro: 'Let regulars book their barber online, manage the walk-in queue at the door, and pay out commissions and tips without a spreadsheet.',
    challenges: [
      { title: 'Regulars want their barber', body: 'Clients book a specific barber from your branded booking app.' },
      { title: 'The door is unpredictable', body: 'Walk-in queue with live wait times for the front desk.' },
      { title: 'Payouts take hours', body: 'Commissions and tips calculated per barber, ready for payroll.' },
    ],
    features: ['client-booking-app', 'appointments-calendar', 'staff-payroll-commissions', 'point-of-sale-payments'],
    faq: [{ q: 'Does SpalonSoft support chair rental?', a: 'Confirm chair-rental support and billing before launch and describe it here.', placeholder: 'chair-rental answer' }],
  },
  {
    slug: 'chains-franchises',
    name: 'Chains & franchises',
    summary: 'Central control with regions, branch overrides and royalties.',
    icon: 'building',
    title: 'Software for salon chains and franchises',
    description: 'Multi-location salon and spa software with a central catalog, regions, branch-level access, consolidated reports and franchise royalties.',
    headline: 'Central control, local flexibility, across every country you operate in',
    intro: 'Run tens or hundreds of branches from one account. Set standards centrally, give branch managers the access they need, and see every branch side by side, even across countries and currencies.',
    challenges: [
      { title: 'Every branch does it differently', body: 'A central catalog and policies, with branch overrides only where you allow them.' },
      { title: 'Data is scattered', body: 'Consolidated reports and branch comparisons in your base currency.' },
      { title: 'Franchise maths is manual', body: 'Royalty and marketing fee calculations on branch revenue.' },
    ],
    features: ['multi-branch-franchise', 'reports-analytics', 'action-board', 'inventory'],
    faq: [{ q: 'Can we run branches in several countries?', a: 'Yes. Each branch has its own currency, tax rules, language and time zone.' }],
  },
];

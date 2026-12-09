import type { IconName } from './icons.ts';
import type { MockName } from './mocks.ts';

export interface FeatureGroup {
  title: string;
  items: string[];
}

export interface Faq {
  q: string;
  a: string;
  /** Set when the answer must be confirmed by the owner before launch. */
  placeholder?: string;
}

export interface Feature {
  slug: string;
  name: string;
  summary: string;
  icon: IconName;
  title: string;
  description: string;
  headline: string;
  intro: string;
  mock: MockName;
  groups: FeatureGroup[];
  faq: Faq[];
  related: string[];
}

/**
 * Module groups shown in Features. Copy describes the product scope in
 * docs/feature-inventory.md; keep both in step.
 */
export const features: Feature[] = [
  {
    slug: 'appointments-calendar',
    name: 'Appointments & calendar',
    summary: 'A fast, colour-coded calendar for staff, rooms and equipment.',
    icon: 'calendar',
    title: 'Appointment scheduling and calendar for salons and spas',
    description:
      'Book services, staff, rooms and equipment on one drag-and-drop calendar with processing times, buffers, recurring and group bookings.',
    headline: 'A calendar that understands how your salon actually works',
    intro:
      'Book the right person, room and equipment in one step. Processing time, buffers and parallel services are part of the slot maths, so the day you see is the day you can deliver.',
    mock: 'calendar',
    groups: [
      {
        title: 'Scheduling',
        items: [
          'Staff, room and equipment scheduling in one booking',
          'Multi-service and parallel services, couples and group bookings',
          'Processing and finishing time so a stylist can start another client',
          'Buffers, blocks and recurring appointments',
        ],
      },
      {
        title: 'Front desk',
        items: [
          'Drag and drop to move or resize appointments',
          'Check-in, walk-ins and a waitlist that fills cancelled slots',
          'Arrivals and late-client view for the front desk',
          'Colour coding by service, status or staff',
        ],
      },
      {
        title: 'Policies that protect your time',
        items: [
          'Deposits and prepayment by client segment',
          'Cancellation windows with no-show and late fees',
          'Card on file through your payment provider',
          'Automatic reminders by email, SMS, WhatsApp or push',
        ],
      },
      {
        title: 'Built for every location',
        items: [
          'Each branch keeps its own time zone, hours and holidays',
          'Live updates across every screen at the front desk',
          'Staff who work at several branches appear where they are rostered',
        ],
      },
    ],
    faq: [
      {
        q: 'Can one booking reserve a stylist, a room and a piece of equipment?',
        a: 'Yes. A service can require staff, rooms and equipment, and the calendar only offers slots where all of them are free.',
      },
      {
        q: 'How are time zones handled for chains in different countries?',
        a: 'Every branch has its own time zone. Times are stored in UTC and shown in the branch’s local time, so slot maths stays correct across daylight-saving changes.',
      },
    ],
    related: ['client-booking-app', 'point-of-sale-payments', 'action-board'],
  },
  {
    slug: 'point-of-sale-payments',
    name: 'Point of sale & payments',
    summary: 'Checkout for services, retail, packages and gift cards with split payments.',
    icon: 'pos',
    title: 'Salon point of sale and payments',
    description:
      'Check out services, products, memberships, packages and gift cards. Split payments, tips, refunds and tax-compliant invoices for your country.',
    headline: 'Checkout in seconds, with the right tax every time',
    intro:
      'Ring up services, retail, packages, memberships and gift cards on one ticket. Split the bill, add tips and take payment by card, UPI, wallet or pay-by-link, with invoices that follow your country’s tax rules.',
    mock: 'pos',
    groups: [
      {
        title: 'Checkout',
        items: [
          'Services, products, packages, memberships and gift cards on one ticket',
          'Split payments and split tips between staff',
          'Discounts with manager approval',
          'Dues, refunds and credit notes instead of editing issued invoices',
        ],
      },
      {
        title: 'Payments',
        items: [
          'Razorpay and PhonePe at launch, with Google Pay through UPI in India',
          'Pay-by-link and QR for remote or deposit payments',
          'Saved payment methods tokenised by the provider; card data never touches our servers',
          'Nightly reconciliation against provider settlement reports',
        ],
      },
      {
        title: 'Tax and invoicing',
        items: [
          'Tax engine with inclusive and exclusive pricing',
          'India GST with CGST, SGST and IGST, SAC and HSN codes',
          'VAT and sales tax rules for other countries as data',
          'Gap-free invoice numbering per branch and fiscal year',
        ],
      },
      {
        title: 'Cash management',
        items: ['Register open and close with float', 'Cash in and out with reasons', 'Variance and Z-report at day close', 'Petty cash expenses by category'],
      },
    ],
    faq: [
      {
        q: 'Which payment providers are supported?',
        a: 'Razorpay and PhonePe are supported at launch, and Google Pay works through UPI in India. Providers are adapters, so more gateways can be added per country.',
      },
      {
        q: 'Do you store card numbers?',
        a: 'No. Card details are entered in the payment provider’s hosted fields or checkout, and only a provider token is kept.',
      },
    ],
    related: ['memberships-packages', 'reports-analytics', 'appointments-calendar'],
  },
  {
    slug: 'clients-crm',
    name: 'Clients & CRM',
    summary: 'Rich client profiles, notes, formulas, photos and segments.',
    icon: 'clients',
    title: 'Salon client management and CRM',
    description:
      'Keep every client’s history, preferences, formulas, photos, forms and consents in one profile, shared across all your branches.',
    headline: 'Know every client before they sit in the chair',
    intro:
      'One profile per client across every branch: visits, spend, preferences, formulas, photos, notes and alerts. Intake forms and consents are signed digitally and stored with the profile.',
    mock: 'calendar',
    groups: [
      {
        title: 'Profiles',
        items: [
          'Visit history, spend, preferences and tags',
          'Colour formulas and treatment notes',
          'Before-and-after photos with consent',
          'Family accounts and merging of duplicate records',
        ],
      },
      {
        title: 'Forms and consents',
        items: [
          'Intake and consultation forms with e-signature',
          'SOAP notes for medspas',
          'Consent records with purpose, time and version',
          'Health answers encrypted at field level',
        ],
      },
      {
        title: 'Segments',
        items: ['Segments by visits, spend, services and tags', 'Lapsed and at-risk client lists', 'Birthday and anniversary lists', 'Export with permission checks'],
      },
      {
        title: 'Privacy',
        items: [
          'Data export and deletion requests handled in-app',
          'Who viewed sensitive notes is recorded',
          'Role-based access per branch',
        ],
      },
    ],
    faq: [
      {
        q: 'Can clients visit any of our branches?',
        a: 'Yes. Clients belong to your business, not a single branch, so their history follows them to every location.',
      },
      {
        q: 'How is sensitive health information protected?',
        a: 'Health answers, allergies and treatment notes are encrypted at field level, need a specific permission to view, and every access is logged.',
      },
    ],
    related: ['marketing-loyalty', 'client-booking-app', 'appointments-calendar'],
  },
  {
    slug: 'marketing-loyalty',
    name: 'Marketing & loyalty',
    summary: 'Campaigns, automated journeys, loyalty points, referrals and reviews.',
    icon: 'megaphone',
    title: 'Salon marketing automation and loyalty programs',
    description:
      'Send email, SMS, WhatsApp and push campaigns to segments, automate journeys, run loyalty and referral programs, and request reviews.',
    headline: 'Bring clients back without spending your evenings on it',
    intro:
      'Build segments from real visit and spend data, then send campaigns or set up journeys that run on their own. Loyalty points, tiers and referrals reward the clients who keep you busy.',
    mock: 'board',
    groups: [
      {
        title: 'Campaigns and journeys',
        items: [
          'Email, SMS, WhatsApp and push from one place',
          'Automated journeys: welcome, rebook reminders, win-back, birthdays',
          'A/B tests and attribution back to bookings',
          'Messages only go to clients with valid consent; every message has an unsubscribe link',
        ],
      },
      {
        title: 'Loyalty and referrals',
        items: ['Points and tiers', 'Rewards catalog', 'Referral programs', 'Birthday rewards'],
      },
      {
        title: 'Reputation',
        items: ['Post-visit surveys and NPS', 'Review requests after great visits', 'AI-drafted review replies for you to approve'],
      },
    ],
    faq: [
      {
        q: 'Do you support WhatsApp?',
        a: 'Yes, through the WhatsApp Business Cloud API, alongside email, SMS and web push.',
      },
      {
        q: 'How do you handle marketing consent?',
        a: 'Consent is recorded per channel with time, source and wording. Campaigns skip anyone without valid consent.',
      },
    ],
    related: ['clients-crm', 'ai-assistant', 'reports-analytics'],
  },
  {
    slug: 'memberships-packages',
    name: 'Memberships & packages',
    summary: 'Recurring memberships, packages, gift cards and a prepaid wallet.',
    icon: 'card',
    title: 'Salon memberships, packages and gift cards',
    description:
      'Sell recurring memberships, service packages, gift cards and wallet credit, with auto-renewal, freezes, redemption tracking and liability reports.',
    headline: 'Predictable revenue from your most loyal clients',
    intro:
      'Recurring memberships with credits and member pricing, prepaid packages, gift cards and a wallet. Renewals, freezes and failed payments are handled for you.',
    mock: 'pos',
    groups: [
      {
        title: 'Memberships',
        items: ['Monthly or annual memberships with credits', 'Member pricing and discounts', 'Freeze, pause and cancellation rules', 'Auto-renew with retries for failed payments'],
      },
      {
        title: 'Packages',
        items: ['Series and bundles with validity dates', 'Sharing with family members', 'Redemption tracking per visit'],
      },
      {
        title: 'Gift cards and wallet',
        items: ['Digital and physical gift cards', 'Prepaid wallet with bonus credit', 'Liability reports for your accountant'],
      },
    ],
    faq: [
      {
        q: 'Can clients buy memberships online?',
        a: 'Yes. Memberships, packages and gift cards can be sold in the client booking app as well as at the front desk.',
      },
    ],
    related: ['point-of-sale-payments', 'client-booking-app', 'marketing-loyalty'],
  },
  {
    slug: 'inventory',
    name: 'Inventory',
    summary: 'Retail and back-bar stock, purchase orders, transfers and counts.',
    icon: 'box',
    title: 'Salon inventory management',
    description:
      'Track retail and back-bar stock across branches with purchase orders, receiving, transfers, stock counts, reorder points, batches and expiry.',
    headline: 'Know what is on the shelf, in the back bar and on order',
    intro:
      'Track retail and professional stock per branch. Raise purchase orders, receive deliveries, transfer between branches and count stock, with reorder points and expiry tracking.',
    mock: 'board',
    groups: [
      {
        title: 'Stock',
        items: ['Retail and back-bar (professional use) stock', 'Batches and expiry dates', 'Reorder points and suggestions', 'Valuation by weighted average'],
      },
      {
        title: 'Purchasing',
        items: ['Vendors and purchase orders', 'Receiving with partial deliveries', 'Transfers between branches', 'Stock counts and adjustments with reasons'],
      },
    ],
    faq: [
      {
        q: 'Can product used in a service be deducted automatically?',
        a: 'Yes. Services can consume back-bar products, so stock moves when the service is completed.',
      },
    ],
    related: ['point-of-sale-payments', 'multi-branch-franchise', 'reports-analytics'],
  },
  {
    slug: 'staff-payroll-commissions',
    name: 'Staff, payroll & commissions',
    summary: 'Rotas, time clock, goals, tiered commissions and payroll export.',
    icon: 'staff',
    title: 'Salon staff management, payroll and commissions',
    description:
      'Manage staff profiles, skills, rotas, leave and attendance. Calculate tiered commissions, tips and deductions and export payroll.',
    headline: 'Fair pay, clear rotas and goals your team can see',
    intro:
      'Plan shifts, track attendance and leave, and calculate commissions the way your salon pays them. Each team member sees their own schedule, goals and earnings.',
    mock: 'calendar',
    groups: [
      {
        title: 'People',
        items: ['Profiles, skills and the services each person can do', 'Shifts, rotas and leave', 'Time clock and attendance', 'Staff who work at several branches'],
      },
      {
        title: 'Pay',
        items: ['Tiered commissions on services and retail', 'Tips and assistant splits', 'Deductions', 'Payroll export'],
      },
      {
        title: 'Performance',
        items: ['Goals and progress dashboards', 'Utilisation and rebooking rates', 'Role-based access to every screen'],
      },
    ],
    faq: [
      {
        q: 'Can different staff have different commission plans?',
        a: 'Yes. Commission plans are tiered and can differ by role, person, service category and retail.',
      },
    ],
    related: ['reports-analytics', 'appointments-calendar', 'multi-branch-franchise'],
  },
  {
    slug: 'reports-analytics',
    name: 'Reports & analytics',
    summary: 'Sales, utilisation, retention, tax and liability reports, scheduled to your inbox.',
    icon: 'chart',
    title: 'Salon reports and analytics',
    description:
      'Sales, payments, tax, staff, utilisation, retention, cohorts, liabilities, inventory and marketing ROI. Filter by branch and schedule reports by email.',
    headline: 'The numbers you need, filtered by branch, staff and date',
    intro:
      'Every report can be filtered by branch, region, staff and date, exported and scheduled. Ask questions in plain language and see the report behind the answer.',
    mock: 'board',
    groups: [
      {
        title: 'Reports',
        items: [
          'Sales, payments and tax',
          'Staff performance and utilisation',
          'Retention and cohort analysis',
          'Gift card, package and membership liabilities',
          'Inventory and marketing ROI',
          'Day-close and cancellation or no-show reports',
        ],
      },
      {
        title: 'Delivery',
        items: ['Export to spreadsheet', 'Scheduled reports by email', 'Accountant exports for Tally, QuickBooks and Xero (coming later)'],
      },
      {
        title: 'Ask your data',
        items: ['Ask “What were my top 5 services last month?” in plain language', 'Answers only use data you are allowed to see', 'A link to the underlying report for every answer'],
      },
    ],
    faq: [
      {
        q: 'Can a manager only see their own branch?',
        a: 'Yes. Access is role-based per branch, and reports, exports and AI answers respect it.',
      },
    ],
    related: ['action-board', 'ai-assistant', 'multi-branch-franchise'],
  },
  {
    slug: 'action-board',
    name: 'Intelligent Action Board',
    summary: 'A daily, prioritised list of actions with the money each one is worth.',
    icon: 'spark',
    title: 'Intelligent Action Board for salons and spas',
    description:
      'A prioritised list of actions each day: empty slots to fill, clients to rebook, revenue leaks to fix, each with its estimated value and a one-click action.',
    headline: 'Start every day knowing exactly what to do first',
    intro:
      'Reports tell you what happened. The Action Board tells you what to do about it. Each morning it ranks the actions worth most to your business, explains why, and lets you act in one click.',
    mock: 'board',
    groups: [
      {
        title: 'What it looks for',
        items: [
          'Utilisation: empty slots worth filling today and tomorrow',
          'Rebooking: clients who are due and have not booked',
          'Churn risk: regulars who have gone quiet',
          'Revenue leakage: unpaid dues, unredeemed packages, unreconciled payments',
          'Operations: low stock, expiring certificates, pending data requests',
        ],
      },
      {
        title: 'How it helps',
        items: [
          'Each action shows its estimated money impact',
          'A short explanation of why it matters',
          'One-click actions: send an offer, open the slot, message the client',
          'Assign actions to people and track what got done',
        ],
      },
    ],
    faq: [
      {
        q: 'How is the money impact estimated?',
        a: 'From your own data, such as average ticket and the value of the slot or client. The explanation shows the inputs so you can judge it.',
      },
    ],
    related: ['reports-analytics', 'ai-assistant', 'marketing-loyalty'],
  },
  {
    slug: 'client-booking-app',
    name: 'Client booking app',
    summary: 'Your own branded booking app that clients install from the browser.',
    icon: 'phone',
    title: 'Branded online booking app for salons and spas',
    description:
      'A branded booking app for your clients on your own address. Book, pay deposits, buy memberships and gift cards, and install it from the browser.',
    headline: 'Your brand, your booking app, no app store needed',
    intro:
      'Clients book on your own address, in your colours and fonts. They can install it to their home screen, pay deposits, manage memberships, packages, gift cards and loyalty, and get reminders.',
    mock: 'booking',
    groups: [
      {
        title: 'Booking',
        items: ['Live availability by branch, service and staff', 'Smart slot suggestions', 'Deposits and card on file', 'Reschedule and cancel within your policy'],
      },
      {
        title: 'Account',
        items: ['Memberships, packages, gift cards and wallet', 'Loyalty points and rewards', 'Saved payment methods', 'Data export and deletion requests'],
      },
      {
        title: 'Your brand',
        items: ['Your logo, colours and fonts', 'Your own subdomain or a custom domain', 'Installable to the home screen with your icon', 'Branch links and QR codes for each location'],
      },
    ],
    faq: [
      {
        q: 'Do clients need to download an app from a store?',
        a: 'No. The booking app is a progressive web app. Clients open your link and can add it to their home screen.',
      },
      {
        q: 'Can I use my own domain?',
        a: 'Yes. Your booking app runs on your SpalonSoft subdomain, and you can connect a verified custom domain such as book.yoursalon.com.',
      },
    ],
    related: ['appointments-calendar', 'memberships-packages', 'marketing-loyalty'],
  },
  {
    slug: 'multi-branch-franchise',
    name: 'Multi-branch & franchise',
    summary: 'Central catalog, regions, inter-branch transfers and franchise royalties.',
    icon: 'branches',
    title: 'Multi-location salon and franchise management',
    description:
      'Run many branches from one account: central catalog with branch overrides, regions, consolidated reports, transfers, and franchise royalty calculations.',
    headline: 'One business, every branch, one source of truth',
    intro:
      'Set your catalog and prices centrally and let branches override what they need. Group branches into regions, compare them side by side and, for franchises, calculate royalties and marketing fees.',
    mock: 'board',
    groups: [
      {
        title: 'Central control',
        items: ['Central catalog with branch overrides', 'Regions for grouping branches and managers', 'Roles limited to the branches each person runs', 'Central marketing with branch opt-in'],
      },
      {
        title: 'Across branches',
        items: ['Clients visit any branch with one profile', 'Staff rostered at several branches', 'Inter-branch stock transfers', 'Consolidated and comparison reports'],
      },
      {
        title: 'Franchise',
        items: ['Royalty and marketing fee calculations on branch revenue', 'Franchisee roles with branch-limited access', 'Branches in different countries with their own currency and tax'],
      },
    ],
    faq: [
      {
        q: 'Can branches be in different countries?',
        a: 'Yes. Each branch has its own time zone, currency and tax rules, and reports can convert to your base currency.',
      },
    ],
    related: ['reports-analytics', 'inventory', 'staff-payroll-commissions'],
  },
  {
    slug: 'ai-assistant',
    name: 'AI assistant',
    summary: 'Booking assistant, campaign and review copy, and answers from your data.',
    icon: 'ai',
    title: 'AI assistant for salons and spas',
    description:
      'An AI booking assistant for clients, campaign and review-reply drafts, client note summaries and plain-language answers from your reports.',
    headline: 'An assistant that drafts, summarises and answers, while you decide',
    intro:
      'AI helps with the writing and the digging: it drafts campaign copy and review replies, summarises long client notes, answers questions about your numbers and helps clients book. You review before anything is sent.',
    mock: 'board',
    groups: [
      {
        title: 'For your team',
        items: ['Ask questions about your business in plain language', 'Campaign copy drafts', 'Review reply drafts', 'Client note summaries'],
      },
      {
        title: 'For your clients',
        items: ['Booking assistant chat in the client app', 'Personalised service recommendations'],
      },
      {
        title: 'Guardrails',
        items: ['Answers only use data the person is allowed to see', 'Drafts need human approval before sending', 'Usage is metered per plan'],
      },
    ],
    faq: [
      {
        q: 'Is our client data used to train AI models?',
        a: 'Confirm the AI provider’s data-use terms before launch and state the answer here.',
        placeholder: 'AI data-use answer',
      },
    ],
    related: ['action-board', 'reports-analytics', 'marketing-loyalty'],
  },
];

export function featureBySlug(slug: string): Feature {
  const found = features.find((f) => f.slug === slug);
  if (!found) throw new Error(`Unknown feature: ${slug}`);
  return found;
}

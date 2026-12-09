/** Integration catalogue. Status follows docs/feature-inventory.md: launch = Phase 1-3 release, later = planned. */
export interface Integration {
  name: string;
  category: 'Payments' | 'Messaging' | 'Accounting' | 'Calendar' | 'Developer' | 'Data import';
  description: string;
  status: 'launch' | 'later';
}

export const integrations: Integration[] = [
  { name: 'Razorpay', category: 'Payments', description: 'Cards, UPI, netbanking, wallets, EMI, subscriptions and payment links.', status: 'launch' },
  { name: 'PhonePe Payment Gateway', category: 'Payments', description: 'Standard Checkout, refunds and status checks.', status: 'launch' },
  { name: 'Google Pay', category: 'Payments', description: 'Through UPI in India; through a supporting gateway elsewhere.', status: 'launch' },
  { name: 'Stripe, Adyen, PayPal, Square, Checkout.com', category: 'Payments', description: 'Planned as payment adapters for more countries.', status: 'later' },
  { name: 'WhatsApp Business Cloud API', category: 'Messaging', description: 'Reminders, confirmations and campaigns on WhatsApp.', status: 'launch' },
  { name: 'Email (SMTP, Amazon SES)', category: 'Messaging', description: 'Transactional and marketing email from your verified sender domain.', status: 'launch' },
  { name: 'SMS (MSG91, Twilio)', category: 'Messaging', description: 'Reminders and campaigns by SMS, with DLT templates in India.', status: 'launch' },
  { name: 'Web Push', category: 'Messaging', description: 'Push notifications to the installed client and staff apps.', status: 'launch' },
  { name: 'Tally', category: 'Accounting', description: 'Export sales, tax and payments for your accountant.', status: 'later' },
  { name: 'QuickBooks', category: 'Accounting', description: 'Export sales, tax and payments.', status: 'later' },
  { name: 'Xero', category: 'Accounting', description: 'Export sales, tax and payments.', status: 'later' },
  { name: 'iCal feeds', category: 'Calendar', description: 'Staff can subscribe to their schedule in any calendar app.', status: 'later' },
  { name: 'Webhooks', category: 'Developer', description: 'Get notified when bookings, sales and clients change.', status: 'later' },
  { name: 'Partner REST API', category: 'Developer', description: 'Read and write data from your own systems.', status: 'later' },
  { name: 'Import from other salon software', category: 'Data import', description: 'Clients, services, staff and future appointments.', status: 'launch' },
];

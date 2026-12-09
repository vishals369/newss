export interface Post {
  slug: string;
  title: string;
  description: string;
  datePublished: string;
  dateModified: string;
  author: string;
  readingMinutes: number;
  tags: string[];
  /** True for the sample article that ships as a template. */
  sample: boolean;
}

export const posts: Post[] = [
  {
    slug: 'reduce-no-shows-checklist',
    title: 'A practical checklist to reduce no-shows at your salon',
    description: 'Deposits, reminders, cancellation windows and waitlists: a step-by-step checklist for cutting missed appointments without upsetting good clients.',
    datePublished: '2026-12-01',
    dateModified: '2026-12-01',
    author: 'SpalonSoft team',
    readingMinutes: 6,
    tags: ['Appointments', 'Policies'],
    sample: true,
  },
];

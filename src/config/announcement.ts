import { sitePath } from '../lib/routes';

export interface Announcement {
  enabled: boolean;
  label: string;
  text: string;
  href: string;
  publishAt?: string;
  expireAt?: string;
}

export const homepageAnnouncement: Announcement = {
  enabled: true,
  label: 'NFL analysis',
  text: 'Infrastructure First: Why Smart Teams Build the Line Before Drafting a Franchise Quarterback',
  href: sitePath('articles', 'infrastructure-first'),
};

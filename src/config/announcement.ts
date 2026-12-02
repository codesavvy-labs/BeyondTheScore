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
  label: 'Demo announcement',
  text: 'Read our demonstration article, What Makes a Winning Team?',
  href: sitePath('articles', 'what-makes-a-winning-team'),
};

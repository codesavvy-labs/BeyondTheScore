export const sports = [
  { slug: 'nfl', name: 'NFL', label: 'Football' },
  { slug: 'mlb', name: 'MLB', label: 'Baseball' },
  { slug: 'nba', name: 'NBA', label: 'Basketball' },
] as const;

export const categories = [
  { slug: 'scores', name: 'Scores & Recaps' },
  { slug: 'statistics', name: 'Statistics' },
  { slug: 'standings', name: 'Standings' },
  { slug: 'schedules', name: 'Schedules' },
  { slug: 'articles', name: 'Articles' },
] as const;

export const footerLinks = [
  { slug: 'about', name: 'About' },
  { slug: 'contact', name: 'Contact' },
  { slug: 'privacy', name: 'Privacy Policy' },
] as const;

export type Sport = typeof sports[number]['slug'];
export type Category = typeof categories[number]['slug'];

export function sitePath(...parts: string[]) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return parts.length ? `${base}/${parts.join('/')}/` : `${base}/`;
}

export function artwork(filename: string) {
  return `${sitePath('art')}${filename}`;
}

export function categoryPath(category: Category, sport?: Sport) {
  return sport ? sitePath(sport, category) : sitePath(category);
}

import { sitePath } from './routes';

const sources = import.meta.glob<string>('../content/matchup-reports/*.html', {
  eager: true,
  query: '?raw',
  import: 'default',
});

function readReport(path: string, html: string) {
  const name = path.match(/\/nfl_(\d{4})_week_(\d{2})_stats_through_(\d{2})\.html$/);
  const styles = html.match(/<style>([\s\S]+?)<\/style>/)?.[1];
  const content = html.match(/<main>([\s\S]+?)<\/main>/)?.[1];
  const script = html.match(/<script>([\s\S]+?)<\/script>/)?.[1];
  if (!name || !styles || !content || !script) {
    throw new Error(`Expected a standalone NFL matchup report: ${path}`);
  }

  const [season, week, cutoff] = name.slice(1).map(Number);
  if (week < 1 || week > 18 || cutoff >= week) {
    throw new Error(`Invalid matchup week or statistics cutoff: ${path}`);
  }

  return {
    season, week, cutoff, styles, content, script,
    title: `${season} NFL Week ${week} Matchups`,
    href: sitePath('nfl', 'statistics', 'matchups', String(season), `week-${week}`),
  };
}

export const matchupArchivePath = sitePath('nfl', 'statistics', 'matchups');
export const matchupReports = Object.entries(sources)
  .map(([path, html]) => readReport(path, html))
  .sort((a, b) => b.season - a.season || b.week - a.week);

if (new Set(matchupReports.map(({ href }) => href)).size !== matchupReports.length) {
  throw new Error('Use one verified NFL matchup report per season and week.');
}

export const latestMatchupReport = matchupReports[0];

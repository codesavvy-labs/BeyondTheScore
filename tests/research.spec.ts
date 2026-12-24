import { createHash } from 'node:crypto';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { compareNFLArticles } from '../src/lib/nflArticles';

const path = '/articles/beyond-the-predictions-2026-week-15/';
const title = 'Beyond the Predictions — Evaluating an NFL Bayesian Model: Week 15 Results and Week 16 Outlook';
const summary = 'Week 15 results and Week 16 outlook: what the model gets right, where it struggles, and what we can learn.';

test('NFL sorting uses original dates and slug regardless of input, updates or manual priority', () => {
  const entries = [
    { id: 'demo', data: { order: -5 } },
    { id: 'old', data: { published: '2026-04-19', updated: '2026-09', order: -4 } },
    { id: 'b', data: { published: '2026-04-27', order: 1 } },
    { id: 'a', data: { published: '2026-04-27', order: 2 } },
  ];
  for (const input of [entries, entries.toReversed()]) {
    expect(input.toSorted(compareNFLArticles).map(e => e.id)).toEqual(['a', 'b', 'old', 'demo']);
  }
});

test('NFL cards and original research preserve the approved manuscript', async ({ page }) => {
  expect((await page.request.get('/articles/winning-football/', { maxRedirects: 0 })).status()).toBe(404);
  await page.goto('/nfl/articles/');
  const cards = page.locator('.article-card');
  expect(await cards.locator('h2 a').evaluateAll(nodes => nodes.map(a => a.getAttribute('href'))))
    .toEqual(['/articles/afc-playoff-race-2026-week-16/', path, '/articles/offensive-line-offseason/', '/articles/infrastructure-first/']);
  await expect(cards.locator('time')).toHaveText(['December 24, 2026', 'December 22, 2026', 'April 27, 2026', 'April 19, 2026']);
  await expect(cards.locator('p:has(time)')).toContainText(['By Thomas Haley', 'By Thomas Haley', 'By InfrastructureFirstGM', 'By InfrastructureFirstGM']);
  await expect(cards.nth(1)).toContainText(summary);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await cards.nth(1).getByRole('link', { name: title }).click();
  await expect(page).toHaveURL(path);
  const article = page.locator('article');
  await expect(article.locator('h1')).toHaveText(title);
  await expect(article.locator('h1 + p')).toHaveText(summary);
  await expect(article.locator('.article-sport')).toHaveText('NFL / NFL Analytics');
  await expect(article.locator('time')).toHaveAttribute('datetime', '2026-12-22');
  await expect(article.locator('.article-author a')).toHaveText(['Thomas Haley', 'GoBeyondTheScore.com']);
  for (const link of await article.locator('.article-author a').all()) {
    await expect(link).toHaveAttribute('href', 'https://gobeyondthescore.com/');
  }
  await expect(article.locator('.article-author img')).toHaveAttribute('src', '/art/masthead.png');
  await expect(article.locator('.article-hero')).toHaveAttribute('src', '/art/featured.png');
  await expect(article.locator('nav, a:has-text("Read the original article")')).toHaveCount(0);
  const body = article.locator('.article-body');
  // One line per manuscript paragraph, heading, list item and table cell, in reading order.
  const lines = await body.locator(':scope > p, h2, li, th, td').allTextContents();
  expect(createHash('sha256').update(lines.join('\n')).digest('hex'))
    .toBe('fe91ade37eb68a11d806eb85c91dd1bb5f94408be329b5fb0830c1da5579a164');
  const repo = 'https://github.com/codesavvy-labs/nfl_bayesian';
  expect(await body.locator('a').evaluateAll(nodes => nodes.map(a => a.getAttribute('href')))).toEqual([
    repo, repo + '/tree/d8605e5/reports/2026/week15',
    repo + '/blob/21857c5/reports/2026/week15/week15_evaluation.md',
    repo + '/tree/a08011e/reports/2026/week16', 'https://www.amazon.com/dp/B0D9HVP8TK',
  ]);
  const chart = body.getByRole('figure', { name: 'Week 15: Model vs. market' });
  await expect(chart.locator('p')).toHaveText('Average absolute prediction error in points · Lower is better');
  await expect(chart.locator('strong')).toHaveText(['Total points error', 'Point margin error']);
  await expect(chart.locator('.legend span')).toHaveText(['Model', 'Market']);
  await expect(chart.locator('.axis span')).toHaveText(['0', '2', '4', '6', '8', '10']);
  await expect(chart.locator('figcaption')).toHaveText('2026 NFL Week 15 · 16 games. Preliminary results do not establish a predictive advantage.');
  const bars = chart.locator('.bar');
  await expect(bars).toHaveText(['Model 7.44', 'Market 7.75', 'Model 8.56', 'Market 8.69']);
  const width = (await chart.locator('.axis').boundingBox())!.width;
  for (const [index, error] of [7.44, 7.75, 8.56, 8.69].entries()) {
    expect((await bars.nth(index).boundingBox())!.width / width * 10).toBeCloseTo(error, 2);
    await expect(bars.nth(index)).toHaveCSS('background-color', index % 2 ? 'rgb(148, 163, 184)' : 'rgb(37, 99, 235)');
  }
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test('tables contain overflow and support keyboard scrolling', async ({ page }) => {
  const width = page.viewportSize()!.width;
  for (const size of width === 390 ? [390, 320] : [width]) {
    await page.setViewportSize({ width: size, height: 900 });
    for (const route of ['/nfl/articles/', path]) {
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready.then(() => true));
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(size);
    }
    const regions = page.locator('.table-scroll');
    await expect(regions.locator('caption')).toHaveCount(3);
    await expect(regions.locator('th[scope=col]')).toHaveCount(10);
    await expect(regions.locator('th[scope=row]')).toHaveCount(11);
    const labels = page.locator(".bar > span, .axis span");
    await expect(labels).toHaveCount(10);
    expect(await labels.evaluateAll(nodes => nodes.every(node =>
      node.getBoundingClientRect().height <= parseFloat(getComputedStyle(node).lineHeight) + 6
    ))).toBe(true);
    await page.locator('.article-author a').last().focus();
    for (const region of await regions.all()) {
      await page.keyboard.press('Tab');
      await expect(region).toBeFocused();
      if (await region.evaluate(el => el.scrollWidth > el.clientWidth)) {
        await page.keyboard.press('ArrowRight');
        await expect.poll(() => region.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
      }
    }
    if (size === 320) {
      await page.emulateMedia({ forcedColors: 'active' });
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    }
  }
});

import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

test('Week 16 article links to the approved scenarios and shows the ranked records', async ({ page }) => {
  await page.goto('/nfl/articles/');
  await page.locator('.article-card').first().getByRole('link', { name: /^The AFC Playoff Race/ }).click();
  const article = page.getByRole('article');
  const title = await article.locator('h1').innerText();
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title);
  await expect(article.locator('time')).toHaveAttribute('datetime', '2026-12-24');
  const link = article.getByRole('link', { name: /Download all 32/ });
  const csv = await page.request.get((await link.getAttribute('href'))!);
  const approved = readFileSync('research/nfl_playoff_scenarios/week16/scenarios.csv');
  expect((await csv.body()).equals(approved)).toBe(true);
  const rows = approved.toString().trim().split(/\r?\n/).slice(1);
  expect(rows).toHaveLength(32);
  const tables = article.getByRole('table');
  await expect(tables).toHaveCount(5);
  const records = rows.slice(0, 5).flatMap(row => {
    const cells = row.split(',');
    return [(Number(cells[11]) * 100).toFixed(2) + '%',
      ...[2, 4, 6, 8, 10].map(i => cells[i].replace(/-0$/, '').replaceAll('-', '–'))];
  });
  await expect(tables.nth(1).locator('tbody :is(th, td)')).toHaveText(records);
  await expect(tables.nth(0).locator('td:nth-child(3)')).toHaveText(['76.38%', '38.08%', '41.43%', '42.93%', '41.76%']);
  await expect(tables.nth(2).locator('td')).toHaveText(['12.05%', '33.65%', '35.16%', '16.30%', '2.83%']);
  await expect(tables.nth(3).locator('td')).toHaveText(['84.44%', '9.78%', '5.78%']);
  await expect(tables.nth(4).locator('td')).toHaveText([
    '41.76%', '33.24%', '24.46%', '23.83%', '9.86%', '34.34%', '13.96%',
  ]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(page.viewportSize()!.width);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

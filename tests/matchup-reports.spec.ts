import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const week13Title = '2026 NFL Week 13 Matchups';
const week11Title = '2026 NFL Week 11 Matchups';
const statistics = 'nfl/statistics/';
const archive = `${statistics}matchups/`;
const reportUrl = (week: number) => `${archive}2026/week-${week}/`;
test('links connect the homepage, NFL Statistics, season archive and weekly reports', async ({ page }) => {
  const base = '/';
  await page.goto(base + archive);
  const latest = page.getByRole('main').getByRole('region').first().getByRole('link').first();
  const latestPath = (await latest.getAttribute('href'))!;
  const latestTitle = await latest.innerText();
  expect(latestPath).toBe(base + reportUrl(16));
  expect(latestTitle).toBe('2026 NFL Week 16 Matchups');

  await page.goto(base);
  await page.getByRole('list', { name: 'NFL', exact: true }).getByRole('link', { name: 'Statistics' }).click();
  await expect(page).toHaveURL(base + statistics);
  await page.getByRole('link', { name: latestTitle, exact: true }).click();
  await expect(page).toHaveURL(latestPath);
  await page.goBack();
  await page.getByRole('link', { name: 'Weekly Matchup Report Archive' }).click();
  await expect(page).toHaveURL(base + archive);
  const season = page.getByRole('region', { name: '2026 Season' });
  const links = await season.getByRole('link').allTextContents();
  expect(links).toEqual([16, 15, 14, 13, 11].map((week) => `2026 NFL Week ${week} Matchups`));
  expect(links.indexOf(week13Title)).toBeGreaterThanOrEqual(0);
  expect(links.indexOf(week11Title)).toBeGreaterThan(links.indexOf(week13Title));
  await season.getByRole('link', { name: week13Title }).click();
  await expect(page).toHaveURL(base + reportUrl(13));
  await expect(page.getByRole('heading', { name: week13Title })).toBeVisible();
  await expect(page.getByText('Quarter-by-Quarter Analysis · Statistics Through Week 12')).toBeVisible();
  await page.getByRole('link', { name: 'Weekly Matchup Report Archive' }).click();
  await season.getByRole('link', { name: week11Title }).click();
  await expect(page).toHaveURL(base + reportUrl(11));
  await expect(page.getByRole('heading', { name: week11Title })).toBeVisible();
  await expect(page.getByText('Quarter-by-Quarter Analysis · Statistics Through Week 10')).toBeVisible();
  await expect(page.getByLabel('Matchup', { exact: true }).locator('option')).toHaveCount(13);
  await page.getByRole('link', { name: 'Weekly Matchup Report Archive' }).click();
  await page.getByRole('link', { name: 'Back to NFL Statistics' }).click();
  await expect(page).toHaveURL(base + statistics);
  await page.getByRole('link', { name: latestTitle, exact: true }).click();
  await page.getByRole('link', { name: 'Back to Go Beyond the Score' }).click();
  await expect(page).toHaveURL(base);
});

for (const { week, count, expectedHash } of [
  { week: 13, count: 14, expectedHash: '2ef1c34c57a98fca159938379d1f393adf13e7fdabb3716a51bede23b43eab85' },
  { week: 15, count: 16, expectedHash: '8c67c3c469539773330bc9f0004dc780108d24e287c976b879a5ac901b1031e9' },
  { week: 16, count: 16, expectedHash: 'a648a56a7160c99a63f236dc2222dcd22ecc39d7222d4ee526e1f8abb43c3fd2' },
]) {
  test(`each Week ${week} matchup shows its original four quarter tables without page overflow`, async ({ page }) => {
    const base = '/';
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    const response = await page.goto(base + reportUrl(week));
    expect(response?.ok()).toBeTruthy();

    const sections = (await response!.text()).match(/<section id="game-\d+" class="matchup">[\s\S]*?<\/section>/g)!;
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(sections.join('')));
    const hex = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
    expect(hex).toBe(expectedHash);

    const originals = await page.evaluate((markup) => {
      const report = new DOMParser().parseFromString(markup, 'text/html');
      return [...report.querySelectorAll('.matchup')].map((game) => ({
        id: game.id,
        heading: game.querySelector('h2')!.textContent!,
        html: game.innerHTML,
      }));
    }, sections.join(''));
    expect(originals).toHaveLength(count);
    const picker = page.getByLabel('Matchup', { exact: true });
    await expect(picker.locator('option')).toHaveText(originals.map((game) => game.heading));
    if (week === 16) {
      const games = [
        'HOU at PHI', 'GB at CHI', 'BUF at DEN', 'LA at SEA',
        'TB at ATL', 'CLE at BAL', 'CIN at IND', 'LAC at MIA',
        'WAS at MIN', 'ARI at NO', 'NE at NYJ', 'CAR at PIT',
        'TEN at LV', 'SF at KC', 'JAX at DAL', 'NYG at DET',
      ];
      const options = await picker.locator('option').allTextContents();
      expect(options).toEqual(games);
      expect(new Set(options.flatMap((game) => game.split(' at '))).size).toBe(32);
    }
    const initial = page.locator('.matchup:visible');
    await expect(initial).toHaveAttribute('id', originals[0].id);
    await picker.focus();
    await page.keyboard.press('ArrowDown');
    await expect(initial).toHaveAttribute('id', originals[1].id);

    for (const original of originals) {
      await picker.selectOption(original.id);
      const matchup = page.locator('.matchup:visible');
      await expect(matchup).toHaveAttribute('id', original.id);
      await expect(matchup.getByRole('heading')).toHaveText(original.heading);
      await expect(matchup.locator('caption')).toHaveText(['Quarter 1', 'Quarter 2', 'Quarter 3', 'Quarter 4']);
      expect(await matchup.innerHTML()).toBe(original.html);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        page.viewportSize()!.width,
      );
    }

    const accessibility = await new AxeBuilder({ page }).withTags([
      'wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa',
    ]).analyze();
    expect(accessibility.violations).toEqual([]);
    expect(errors).toEqual([]);
  });
}

for (const week of [11, 13]) {
  test(`Week ${week} keeps readable ranking colors in light and dark mode`, async ({ page }) => {
    const base = '/';
    for (const mode of ['light', 'dark', 'dark without scope'] as const) {
      await page.emulateMedia({ colorScheme: mode === 'light' ? 'light' : 'dark' });
      await page.goto(base + reportUrl(week));
      const report = page.locator('.matchup-report');
      const matchup = report.locator('.matchup:visible');
      const palette = [
        { rank: '1–8', className: 'strong', foreground: 'rgb(21, 83, 52)', background: 'rgb(222, 244, 231)' },
        { rank: '25–32', className: 'weak', foreground: 'rgb(132, 43, 37)', background: 'rgb(250, 227, 225)' },
      ];

      // In dark mode also exercise the fallback for browsers without CSS @scope.
      if (mode === 'dark without scope') {
        await report.evaluate((element) => {
          const style = element.nextElementSibling;
          if (style?.tagName !== 'STYLE' || !style.textContent?.includes('@scope')) {
            throw new Error('Expected the imported report stylesheet after the report');
          }
          style.remove();
        });
      }

      await expect(report).toHaveCSS('color-scheme', 'light only');
      for (const { rank, className, foreground, background } of palette) {
        const legend = report.locator('.legend').getByText(rank, { exact: true });
        const cell = matchup.locator(`td.${className}`).first();
        await expect(legend).toBeVisible();
        await expect(cell).toBeVisible();
        for (const highlight of [legend, cell]) {
          await expect(highlight).toHaveCSS('background-color', background);
          await expect(highlight).toHaveCSS('color', foreground);
        }
        await expect(cell.locator('strong')).toHaveCSS('color', foreground);
        await expect(cell.locator('small')).toHaveCSS('color', foreground);
      }
    }
  });
}

test.describe('report without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('all Week 13 tables remain visible', async ({ page }) => {
    const base = '/';
    await page.goto(base + reportUrl(13));
    await expect(page.getByLabel('Matchup', { exact: true })).toBeHidden();
    await expect(page.getByRole('table')).toHaveCount(56);
  });
});

test('Week 13 uses the forced-colors palette while keeping ranks readable', async ({ page }) => {
  const base = '/';
  await page.emulateMedia({ forcedColors: 'active' });
  await page.goto(base + reportUrl(13));
  const report = page.locator('.matchup-report');
  const strongRank = report.locator('.matchup:visible td.strong').first();
  await expect(strongRank).toHaveCSS('forced-color-adjust', 'auto');
  await expect(strongRank).not.toHaveCSS('background-color', 'rgb(222, 244, 231)');
  await expect(strongRank.locator('small')).toHaveText(/\d+/);
  await expect(report.locator('.legend').getByText('1–8', { exact: true })).toBeVisible();
  await expect(page.getByLabel('Matchup', { exact: true })).toBeVisible();
});

test('weekly reports link to the correctly branded homepage', async ({ page }) => {
  const base = '/';
  for (const week of [16, 15, 14, 13, 11]) {
    await page.goto(base + archive);
    const title = `2026 NFL Week ${week} Matchups`;
    await page.getByRole('link', { name: title }).click();
    await expect(page).toHaveURL(base + reportUrl(week));
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
    await expect(page.getByText(`Quarter-by-Quarter Analysis · Statistics Through Week ${week - 1}`)).toBeVisible();
    await expect(page).toHaveTitle(title + ' | Go Beyond the Score');
    await expect(page.getByRole('link', { name: 'Back to Go Beyond the Score', exact: true })).toHaveAttribute('href', base);
    await expect(page.locator('footer strong')).toHaveText('Go Beyond the Score');
  }
});

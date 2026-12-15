import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const title = 'Infrastructure First: Why Smart Teams Build the Line Before Drafting a Franchise Quarterback';
const subtitle = 'Most teams draft quarterbacks. Smart teams build lines.';
const articlePath = 'articles/infrastructure-first/';
const authorUrl = 'https://infrastructurefirstgm.substack.com';
const bannerAlt = 'Illustration of an offensive line protecting its quarterback';

async function sha256(value: string | Uint8Array) {
  const bytes = typeof value === 'string' ? new TextEncoder().encode(value) : new Uint8Array(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

test('editorial article preserves supplied copy, metadata and artwork', async ({ page }, info) => {
  const base = info.project.name === 'repository' ? '/BeyondTheScore/' : '/';
  await page.goto(base + articlePath);
  const article = page.getByRole('article');
  await expect(article.getByRole('heading', { level: 1 })).toHaveText(title);
  await expect(article.locator('h1 + p')).toHaveText(subtitle);
  await expect(article.getByText('NFL / Analysis & Opinion')).toBeVisible();
  await expect(article.getByRole('link', { name: 'InfrastructureFirstGM', exact: true })).toHaveAttribute('href', authorUrl);
  await expect(article.getByRole('link', { name: 'InfrastructureFirst', exact: true })).toHaveAttribute('href', authorUrl);
  await expect(article.getByRole('link', { name: 'Read the original article on InfrastructureFirst' })).toHaveAttribute(
    'href', authorUrl + '/p/infrastructure-first-why-smart-teams',
  );
  await expect(article.locator('time[datetime="2026-04-19"]')).toHaveText('April 19, 2026');
  await expect(article.locator('time[datetime="2026-09"]')).toHaveText('September 2026');

  const body = article.locator('.article-body');
  await expect(body.locator('h2 > strong')).toHaveCount(7);
  await expect(body.locator('p').last()).toHaveText(subtitle);
  const blocks = await body.locator(':scope > *').evaluateAll((elements) =>
    elements.map((element) => [element.tagName, element.textContent]),
  );
  // Digest of the ordered block types and exact text from the owner-supplied Markdown.
  expect(await sha256(JSON.stringify(blocks))).toBe('a966a671f52d0e1a5617cd151e62f700e7aee584de618d6d924c22b65edf9792');

  for (const [alt, width, height, digest] of [
    [bannerAlt, 1456, 607, 'e45e743d29f3b5d3a46ae5255de8972fbca9ab27ce6232071e1844bc222f7d9a'],
    ['InfrastructureFirst publication logo', 512, 512, '1636f7bbaf9015061570f5df7e3118f9c8b9e3c204ae3b264d4a12c54bafdc8f'],
  ] as const) {
    const image = article.getByRole('img', { name: alt });
    await expect(image).toBeVisible();
    const src = await image.getAttribute('src');
    expect(src).toMatch(new RegExp('^' + base));
    const asset = await page.request.get(src!);
    expect(asset.ok()).toBeTruthy();
    expect(await sha256(await asset.body())).toBe(digest);
    await expect(image).toHaveJSProperty('naturalWidth', width);
    await expect(image).toHaveJSProperty('naturalHeight', height);
    const box = (await image.boundingBox())!;
    expect(Math.abs(box.height - box.width * height / width)).toBeLessThan(1);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(page.viewportSize()!.width);
  expect((await article.boundingBox())!.width).toBeLessThanOrEqual(760);
  expect((await article.getByRole('img', { name: bannerAlt }).boundingBox())!.width).toBe((await article.boundingBox())!.width);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test('the homepage leads to the editorial article through NFL Articles', async ({ page }, info) => {
  const base = info.project.name === 'repository' ? '/BeyondTheScore/' : '/';
  await page.goto(base);
  await page.getByRole('list', { name: 'NFL', exact: true }).getByRole('link', { name: 'Articles' }).click();
  await expect(page).toHaveURL(base + 'nfl/articles/');
  const articleLink = page.getByRole('link', { name: title, exact: true });
  await expect(articleLink).toHaveCount(1);
  await articleLink.click();
  await expect(page).toHaveURL(base + articlePath);
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Home' }).click();
  await expect(page).toHaveURL(base);
});

test('existing demonstration articles remain accessible through their categories', async ({ page }, info) => {
  const base = info.project.name === 'repository' ? '/BeyondTheScore/' : '/';
  for (const [league, slug] of [
    ['NFL', 'winning-football'],
    ['MLB', 'winning-close-games'],
    ['NBA', 'why-teamwork-matters'],
    [undefined, 'what-makes-a-winning-team'],
  ]) {
    await page.goto(base);
    if (league) {
      await page.getByRole('list', { name: league, exact: true }).getByRole('link', { name: 'Articles' }).click();
    } else {
      await page.getByRole('link', { name: 'Search' }).click();
      const categories = page.getByRole('navigation', { name: 'Content categories' });
      const toggle = categories.getByRole('button', { name: 'Content categories' });
      if (await toggle.isVisible()) await toggle.click();
      await categories.getByRole('link', { name: 'Articles' }).click();
    }
    const articlePath = base + 'articles/' + slug + '/';
    await page.getByRole('main').locator(`a[href="${articlePath}"]`).click();
    await expect(page).toHaveURL(articlePath);
    await expect(page.getByText('Demonstration content', { exact: true })).toBeVisible();
  }
});

test('article fits 320px with forced colors and keyboard focus', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'Exercises a narrow smartphone viewport');
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto('/' + articlePath);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

  await page.emulateMedia({ forcedColors: 'active' });
  expect(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)).toBeTruthy();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  const byline = page.getByRole('link', { name: 'InfrastructureFirstGM', exact: true });
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(byline).toBeFocused();
  await expect(byline).toHaveCSS('outline-style', 'solid');
  await expect(byline).toHaveCSS('forced-color-adjust', 'auto');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test('NFL readers can navigate both Infrastructure First installments', async ({ page }, info) => {
  const base = info.project.name === 'repository' ? '/BeyondTheScore/' : '/';
  const second = 'Infrastructure First: Who Actually Built Their Offensive Line This Offseason?';
  await page.goto(base + 'nfl/articles/');
  await page.getByRole('link', { name: second, exact: true }).click();
  const path = base + 'articles/offensive-line-offseason/';
  await expect(page).toHaveURL(path);
  const article = page.getByRole('article');
  await expect(article.locator('h1')).toHaveText(second);
  await expect(article.locator('h1 + p')).toHaveText('“Most teams added players—few actually fixed protection”');
  await expect(article.locator('time')).toHaveText('April 27, 2026');
  await expect(article.locator('time')).toHaveAttribute('datetime', '2026-04-27');
  await expect(article.getByRole('link', { name: 'InfrastructureFirstGM' })).toHaveAttribute('href', authorUrl);
  await expect(article.getByRole('link', { name: 'Read the original article on InfrastructureFirst' })).toHaveAttribute(
    'href', authorUrl + '/p/infrastructure-first-who-actually',
  );
  const images = article.locator('img');
  await expect(images).toHaveCount(2);
  const assets = await images.evaluateAll(nodes => nodes.map(node => node.getAttribute('src')));
  const body = article.locator('.article-body');
  await expect(body.locator('h4')).toHaveCount(32);
  await expect(body).toHaveCSS('font-family', /^Georgia,/);
  if (page.viewportSize()!.width >= 768) {
    await expect(body).toHaveCSS('font-size', '18px');
    await expect(body).toHaveCSS('line-height', '30.6px');
  }
  const evaluations = await body.locator('h4').evaluateAll(teams => teams.map(team => {
    const fa = team.nextElementSibling!;
    const draft = fa.nextElementSibling!;
    const commentary = draft.nextElementSibling!;
    const verdict = commentary.nextElementSibling!;
    return [
      fa.querySelector('strong')?.textContent,
      draft.querySelector('strong')?.textContent,
      getComputedStyle(draft).marginTop,
      commentary.tagName,
      getComputedStyle(commentary).marginTop,
      getComputedStyle(verdict).marginTop,
      verdict.querySelector('strong')?.textContent,
      verdict.querySelector('em')?.textContent,
    ];
  }));
  for (const evaluation of evaluations) {
    expect(evaluation).toEqual(['FA:', 'Draft:', '0px', 'P', '0px', '16px', 'Verdict:', expect.stringMatching(/.+/)]);
  }
  await expect(body.getByRole('heading', { name: 'Los Angeles Rams' })).toBeVisible();
  await expect(body).toContainText('Can you control the line of scrimmage?');
  await expect(body.locator('p').last()).toContainText('from Day 1.');
  const blocks = await body.locator(':scope > *').evaluateAll(nodes => nodes.map(node => [node.tagName, node.textContent]));
  expect(await sha256(JSON.stringify(blocks))).toBe('73a9ab57668356bfcd6b9307cd5587653b607ad75b0237865cb84018bc029944');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(page.viewportSize()!.width);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  const series = article.getByRole('navigation', { name: 'Infrastructure First series' });
  await series.getByRole('link', { name: 'Previous in series — ' + title }).click();
  await expect(page).toHaveURL(base + articlePath);
  expect(await images.evaluateAll(nodes => nodes.map(node => node.getAttribute('src')))).toEqual(assets);
  await series.getByRole('link', { name: 'Next in series — ' + second }).click();
  await expect(page).toHaveURL(path);
});

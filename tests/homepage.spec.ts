import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const categories = ['scores', 'statistics', 'standings', 'schedules', 'articles'];
const leagues = ['nfl', 'mlb', 'nba'];

async function sha256(bytes: Uint8Array) {
  const digest = await crypto.subtle.digest('SHA-256', new Uint8Array(bytes));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function homePath(project: string) {
  return project === 'repository' ? '/BeyondTheScore/' : '/';
}

async function openCategories(page: Page) {
  const toggle = page.getByRole('button', { name: 'Content categories' });
  if (await toggle.isVisible() && await toggle.getAttribute('aria-expanded') === 'false') {
    await toggle.click();
  }
}

test('homepage renders only the approved navigation portal and loads its artwork', async ({ page }, info) => {
  const errors: string[] = [];
  const assets: { type: string; url: string; ok: boolean }[] = [];
  page.on('response', (response) => {
    const type = response.request().resourceType();
    if (['stylesheet', 'font', 'image'].includes(type)) {
      assets.push({ type, url: response.url(), ok: response.ok() });
    }
  });
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  const response = await page.goto(homePath(info.project.name));
  expect(response?.ok()).toBeTruthy();
  await expect(page).toHaveTitle('Go Beyond the Score');
  const banner = page.getByRole('img', { name: 'Go Beyond the Score', exact: true });
  await expect(banner).toBeVisible();
  const bannerPath = homePath(info.project.name) + 'art/masthead.png';
  await expect(banner).toHaveAttribute('src', bannerPath);
  const bannerResponse = await page.request.get(bannerPath);
  expect(bannerResponse.ok()).toBeTruthy();
  expect(await sha256(await bannerResponse.body())).toBe(
    '4a6826edbc170b17e5bab6ded0adbc0f1eaad30ecf707136ea3dd73b05b3e7d9',
  );
  await expect(page.locator('.masthead').getByText('GoBeyondTheScore.com', { exact: true })).toBeVisible();
  await expect(page.getByText('All the sports you love. Just the information you want.')).toBeVisible();
  const main = page.getByRole('main');
  const graphic = main.getByRole('img', { name: 'A football on the turf inside a stadium' });
  await expect(graphic).toBeVisible();
  const graphicPath = homePath(info.project.name) + 'art/featured.png';
  await expect(graphic).toHaveAttribute('src', graphicPath);
  const graphicResponse = await page.request.get(graphicPath);
  expect(graphicResponse.ok()).toBeTruthy();
  expect(await sha256(await graphicResponse.body())).toBe(
    'ef1c22c7dc0a070a93f66c59a3951a2d3f92d076494b953c3c9ce132e5376df8',
  );
  await expect(graphic).toHaveJSProperty('naturalWidth', 676);
  await expect(graphic).toHaveJSProperty('naturalHeight', 325);
  await expect(main.locator(':scope > *')).toHaveCount(2);
  await expect(main.locator(':scope > img:first-child')).toHaveAttribute('src', graphicPath);
  await expect(main.locator(':scope > nav:last-child')).toHaveAccessibleName('Leagues');
  await expect(main.getByRole('link')).toHaveCount(18);
  await expect(main).toHaveText(
    leagues.map((league) => league.toUpperCase() + 'Scores & RecapsStatisticsStandingsSchedulesArticles').join(''),
  );
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(page.getByRole('contentinfo')).toBeVisible();
  const header = page.getByRole('banner');
  await expect(header.getByRole('navigation', { name: 'Primary' })).toHaveCount(0);
  await expect(header.getByRole('link', { name: /^(Home|NFL|MLB|NBA)$/ })).toHaveCount(0);
  const mastheadElement = header.locator('.masthead');
  const masthead = await mastheadElement.boundingBox();
  const artwork = await mastheadElement.getByRole('img').boundingBox();
  const viewportWidth = page.viewportSize()!.width;
  const gutter = viewportWidth >= 1024 ? 40 : viewportWidth >= 768 ? 24 : 16;
  expect(Math.abs(artwork!.width - Math.min(760, viewportWidth - 2 * gutter))).toBeLessThan(1);
  expect(Math.abs(artwork!.height - artwork!.width * 214 / 1199)).toBeLessThan(1);
  const currentPadding = await mastheadElement.evaluate((element) =>
    Number.parseFloat(getComputedStyle(element).paddingBlockStart),
  );
  const previousPadding = Math.min(48, Math.max(20, viewportWidth * 0.033));
  const previousHeight = masthead!.height + 2 * (previousPadding - currentPadding) + 4;
  expect(1 - masthead!.height / previousHeight).toBeGreaterThanOrEqual(0.14);
  expect(1 - masthead!.height / previousHeight).toBeLessThanOrEqual(0.24);
  await expect(header.getByRole('navigation', { name: 'Content categories' })).toHaveCount(0);
  await expect(header.locator(':scope > *')).toHaveCount(1);
  await expect(page.locator('img')).toHaveCount(2);
  const graphicBox = (await graphic.boundingBox())!;
  expect(graphicBox.y - (masthead!.y + masthead!.height)).toBeCloseTo(viewportWidth >= 1024 ? 88 : 48);
  expect(graphicBox.x + graphicBox.width / 2).toBeCloseTo(viewportWidth / 2);
  expect(graphicBox.width).toBeCloseTo(Math.min(777, viewportWidth - 2 * gutter));
  expect(Math.abs(graphicBox.height - graphicBox.width * 325 / 676)).toBeLessThan(1);
  const background = await page.locator('.masthead').evaluate((element) => getComputedStyle(element).backgroundImage);
  const backgroundUrl = background.match(/url\("(.+)"\)/)?.[1];
  expect(backgroundUrl).toBeTruthy();
  expect((await page.request.get(backgroundUrl!)).ok()).toBeTruthy();
  const loadedFonts = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter((font) => font.status === 'loaded').map((font) => font.family);
  });
  expect(loadedFonts).toContain('Inter');
  expect(assets.map(({ type }) => type)).toEqual(expect.arrayContaining(['stylesheet', 'font', 'image']));
  for (const asset of assets) {
    expect(asset.ok, asset.url).toBeTruthy();
    expect(new URL(asset.url).pathname.startsWith(homePath(info.project.name)), asset.url).toBeTruthy();
  }

  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
  for (const link of await page.locator('nav a:visible').all()) {
    const box = await link.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
  }
  expect(errors).toEqual([]);
});

test('homepage league buttons are equally sized, aligned and clickable at their edges', async ({ page }, info) => {
  const base = homePath(info.project.name);
  const desktop = page.viewportSize()!.width >= 1024;
  await page.goto(base);
  const navigation = page.getByRole('navigation', { name: 'Leagues' });
  const links = navigation.getByRole('heading', { level: 2 }).getByRole('link');
  await expect(links).toHaveText(leagues.map((league) => league.toUpperCase()));
  await expect(navigation.locator('img, svg')).toHaveCount(0);
  const graphic = await page.getByRole('img', { name: 'A football on the turf inside a stadium' }).boundingBox();
  const row = await navigation.boundingBox();
  expect(row!.y - (graphic!.y + graphic!.height)).toBeCloseTo(desktop ? 80 : 48);
  const firstButton = await links.first().boundingBox();
  for (const link of await links.all()) {
    const box = await link.boundingBox();
    expect(box!.y).toBeCloseTo(firstButton!.y);
    expect(box!.width).toBeCloseTo(firstButton!.width, 1);
    expect(box!.height).toBe(desktop ? 96 : 72);
  }
  for (const league of leagues) {
    const link = navigation.getByRole('link', { name: league.toUpperCase(), exact: true });
    await expect(link).toHaveCSS('background-color', 'rgb(16, 36, 61)');
    await expect(link).toHaveCSS('color', 'rgb(255, 255, 255)');
    await expect(link).toHaveCSS('font-size', desktop ? '48px' : '36px');
    await expect(link).toHaveCSS('min-height', desktop ? '96px' : '72px');
    await expect(link).toHaveCSS('font-weight', '700');
    await expect(link).toHaveCSS('font-family', /^Inter,/);
    await link.click({ position: { x: 4, y: firstButton!.height / 2 } });
    await expect(page).toHaveURL(`${base}${league}/`);
    await page.goBack();
  }
});

test('all three league buttons and labels fit on a 320px smartphone', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'Uses the smartphone viewport and touch configuration');
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto(homePath(info.project.name));
  await page.evaluate(() => document.fonts.ready.then(() => undefined));

  const links = page.getByRole('navigation', { name: 'Leagues' }).getByRole('heading', { level: 2 }).getByRole('link');
  await expect(links).toHaveText(leagues.map((league) => league.toUpperCase()));
  const firstButton = await links.first().boundingBox();
  for (const link of await links.all()) {
    const box = await link.boundingBox();
    expect(box!.y).toBeCloseTo(firstButton!.y);
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(320);
    expect(await link.evaluate((element) => {
      const label = document.createRange();
      label.selectNodeContents(element);
      const text = label.getBoundingClientRect();
      const button = element.getBoundingClientRect();
      return text.left >= button.left && text.right <= button.right;
    })).toBeTruthy();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('navigation links resolve and active categories retain the league', async ({ page }, info) => {
  const base = homePath(info.project.name);
  await page.goto(base);
  for (const href of new Set(await page.locator('a[href^="/"]').evaluateAll((links) =>
    links.map((link) => link.getAttribute('href')!),
  ))) {
    expect(href.startsWith(base), href).toBeTruthy();
    expect((await page.request.get(href)).ok(), href).toBeTruthy();
  }
  for (const league of leagues) {
    const primary = page.getByRole('navigation', { name: 'Primary' });
    const navigation = league === leagues[0] ? page.getByRole('navigation', { name: 'Leagues' }) : primary;
    await navigation.getByRole('link', { name: league.toUpperCase() }).click();
    await expect(page).toHaveURL(`${base}${league}/`);
    await expect(page.locator('.masthead span')).toHaveText('GoBeyondTheScore.com');
    for (const category of categories) {
      await openCategories(page);
      const secondary = page.getByRole('navigation', { name: 'Content categories' });
      const link = secondary.locator(`a[href="${base}${league}/${category}/"]`);
      await link.click();
      await expect(page).toHaveURL(`${base}${league}/${category}/`);
      if (league === 'nfl' && category === 'statistics') {
        await expect(page.getByRole('heading', { name: 'NFL Statistics', exact: true })).toBeVisible();
      } else if (category === 'articles') {
        await expect(page.getByRole('heading', { name: `${league.toUpperCase()} Articles`, exact: true })).toBeVisible();
      } else {
        await expect(page.getByText('This page is in development.', { exact: false })).toBeVisible();
      }
      await expect(primary.locator('[aria-current]')).toHaveText(league.toUpperCase());
      await expect(link).toHaveAttribute('aria-current', 'page');
    }
  }
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Home' }).click();
  await expect(page).toHaveURL(base);
});

test('homepage search remains available in the footer', async ({ page }, info) => {
  const base = homePath(info.project.name);
  await page.goto(base);
  await page.getByRole('contentinfo').getByRole('link', { name: 'Search' }).click();
  await expect(page).toHaveURL(`${base}search/`);
  await expect(page.getByRole('heading', { name: 'Search' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Search' })).toHaveAttribute('aria-current', 'page');
});

test('keyboard users can skip the header and operate the mobile menu', async ({ page }, info) => {
  await page.goto(homePath(info.project.name));
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  expect(await skip.evaluate((link) => getComputedStyle(link).outlineStyle)).toBe('solid');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await page.goto(homePath(info.project.name) + 'nfl/');
  const secondary = page.getByRole('navigation', { name: 'Content categories' });
  const toggle = secondary.getByRole('button', { name: 'Content categories' });
  const scores = secondary.getByRole('link', { name: 'Scores & Recaps' });
  if (info.project.name === 'mobile') {
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Tab');
    await expect(scores).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(toggle).toBeFocused();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  } else {
    await expect(toggle).toBeHidden();
    await expect(scores).toBeVisible();
  }
});

test('homepage passes automated WCAG A and AA checks', async ({ page }, info) => {
  await page.goto(homePath(info.project.name));
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(result.violations).toEqual([]);
});

test('each homepage league heading has five links to its own categories', async ({ page }, info) => {
  const base = homePath(info.project.name);
  await page.goto(base);
  for (const league of leagues) {
    const group = page.getByRole('list', { name: league.toUpperCase(), exact: true });
    const links = group.getByRole('link');
    await expect(links).toHaveText(['Scores & Recaps', 'Statistics', 'Standings', 'Schedules', 'Articles']);
    const heading = page.getByRole('heading', { name: league.toUpperCase(), exact: true });
    const headingBox = (await heading.boundingBox())!;
    expect((await group.boundingBox())!.y).toBeGreaterThanOrEqual(headingBox.y + headingBox.height);
    for (const [index, category] of categories.entries()) {
      await expect(links.nth(index)).toHaveAttribute('href', base + league + '/' + category + '/');
    }
    await group.getByRole('link', { name: 'Schedules' }).click();
    await expect(page).toHaveURL(base + league + '/schedules/');
    await page.goBack();
  }
});

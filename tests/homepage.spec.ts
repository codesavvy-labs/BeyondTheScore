import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const categories = ['scores', 'statistics', 'standings', 'schedules', 'articles'];
const leagues = ['nfl', 'mlb', 'nba'];

function homePath(project: string) {
  return project === 'repository' ? '/BeyondTheScore/' : '/';
}

async function openCategories(page: Page) {
  const toggle = page.getByRole('button', { name: 'Content categories' });
  if (await toggle.isVisible() && await toggle.getAttribute('aria-expanded') === 'false') {
    await toggle.click();
  }
}

test('homepage shows required content and loads artwork without errors or overflow', async ({ page }, info) => {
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
  await expect(page).toHaveTitle('Beyond The Score');
  await expect(page.getByRole('img', { name: 'Beyond The Score' })).toBeVisible();
  await expect(page.getByText('All the sports you love. Just the information you want.')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: /^Infrastructure First: Why Smart Teams/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Explore Your Favorite Sport' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Latest Articles' })).toBeVisible();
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
  const announcement = await page.getByRole('complementary', { name: 'Announcement' }).boundingBox();
  expect(announcement!.y).toBeCloseTo(masthead!.y + masthead!.height);

  expect(await page.locator('img').evaluateAll((images: HTMLImageElement[]) =>
    images.length === 7 && images.every((image) => image.complete && image.naturalWidth > 0),
  )).toBeTruthy();
  const background = await page.locator('.masthead').evaluate((element) => getComputedStyle(element).backgroundImage);
  const backgroundUrl = background.match(/url\("(.+)"\)/)?.[1];
  expect(backgroundUrl).toBeTruthy();
  expect((await page.request.get(backgroundUrl!)).ok()).toBeTruthy();
  const loadedFonts = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter((font) => font.status === 'loaded').map((font) => font.family);
  });
  expect(loadedFonts).toEqual(expect.arrayContaining(['Inter', 'Barlow Condensed']));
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
  const featured = await page.locator('.featured').boundingBox();
  const row = await navigation.boundingBox();
  expect(row!.y - (featured!.y + featured!.height)).toBeCloseTo(desktop ? 80 : 48);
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

test('navigation and article links resolve and active categories retain the league', async ({ page }, info) => {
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
    for (const category of categories) {
      await openCategories(page);
      const secondary = page.getByRole('navigation', { name: 'Content categories' });
      const link = secondary.locator(`a[href="${base}${league}/${category}/"]`);
      await link.click();
      await expect(page).toHaveURL(`${base}${league}/${category}/`);
      if (league === 'nfl' && category === 'statistics') {
        await expect(page.getByRole('heading', { name: 'NFL Statistics', exact: true })).toBeVisible();
      } else if (league === 'nfl' && category === 'articles') {
        await expect(page.getByRole('heading', { name: 'NFL Articles', exact: true })).toBeVisible();
      } else {
        await expect(page.getByText('This page is in development.', { exact: false })).toBeVisible();
      }
      await expect(primary.locator('[aria-current]')).toHaveText(league.toUpperCase());
      await expect(link).toHaveAttribute('aria-current', 'page');
    }
  }
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Home' }).click();
  await expect(page).toHaveURL(base);
  await page.getByRole('link', { name: 'What Makes a Winning Team?' }).click();
  await expect(page.getByText('Demonstration content', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Search' }).click();
  await expect(page.getByText('Search will be available in a later phase.', { exact: false })).toBeVisible();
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
    await expect(page.getByRole('complementary', { name: 'Announcement' })).toHaveCount(0);
    await page.goBack();
  }
});

test('article announcement scrolls, can be paused and opens its article', async ({ page }, info) => {
  const base = homePath(info.project.name);
  await page.goto(base);
  const banner = page.getByRole('complementary', { name: 'Announcement' });
  const link = banner.getByRole('link');
  const pause = banner.getByRole('button', { name: 'Pause scrolling' });
  const label = banner.getByText('NFL analysis');
  const isSmartphone = page.viewportSize()!.width < 768;
  await expect(label).toBeVisible();
  for (const text of [label, link]) {
    await expect(text).toHaveCSS('font-size', isSmartphone ? '22px' : '26px');
    await expect(text).toHaveCSS('font-weight', '700');
  }
  await expect(banner).toHaveCSS('min-height', isSmartphone ? '52px' : '60px');
  await expect(link).toHaveCSS('animation-name', 'announcement-scroll');
  await expect(link).toHaveCSS('animation-duration', '36s');
  await pause.focus();
  await page.keyboard.press('Space');
  await expect(pause).toHaveAttribute('aria-pressed', 'true');
  await expect(link).toHaveCSS('animation-name', 'none');
  await page.keyboard.press('Space');
  await expect(pause).toHaveAttribute('aria-pressed', 'false');
  await expect(link).toHaveCSS('animation-name', 'announcement-scroll');
  await page.keyboard.press('Shift+Tab');
  await expect(link).toBeFocused();
  await expect(link).toHaveCSS('animation-name', 'none');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(base + 'articles/infrastructure-first/');
});

test('reduced motion shows the announcement as a static link', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(homePath(info.project.name));
  const banner = page.getByRole('complementary', { name: 'Announcement' });
  await expect(banner.getByRole('link')).toHaveCSS('animation-name', 'none');
  await expect(banner.getByRole('button', { name: 'Pause scrolling' })).toBeHidden();
  await expect(banner.getByRole('link')).toBeInViewport();
});

test('scheduled announcement appears at publication and leaves no space at expiration', async ({ page }, info) => {
  const now = new Date('2026-12-02T17:00:00Z');
  await page.clock.install({ time: new Date(now.getTime() - 1_000) });
  await page.clock.pauseAt(now);
  await page.goto(homePath(info.project.name));
  await expect(page.getByRole('button', { name: 'Pause scrolling' })).toBeVisible();
  await page.locator('announcement-banner').evaluate((element) => {
    const scheduled = element.cloneNode(true) as HTMLElement;
    scheduled.dataset.publishAt = new Date(Date.now() + 1_000).toISOString();
    scheduled.dataset.expireAt = new Date(Date.now() + 2_000).toISOString();
    element.replaceWith(scheduled);
  });
  const banner = page.locator('announcement-banner');
  const masthead = page.locator('.masthead');
  const header = page.getByRole('banner');
  await expect(banner).toBeHidden();
  expect((await header.boundingBox())!.height).toBe((await masthead.boundingBox())!.height);
  await page.clock.fastForward(1_000);
  await expect(banner).toBeVisible();
  await page.clock.fastForward(1_000);
  await expect(banner).toBeHidden();
  expect((await header.boundingBox())!.height).toBe((await masthead.boundingBox())!.height);
});

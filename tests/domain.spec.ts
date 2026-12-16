import { expect, test } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';

test('all production pages, internal links and assets resolve at the custom domain root', async ({ page, request, baseURL }, info) => {
  test.skip(info.project.name !== 'desktop', 'The static output is shared across viewports');
  test.setTimeout(120_000);
  const origin = 'https://gobeyondthescore.com';
  const paths = new Set<string>();
  const pages = new Map<string, string[]>();
  const links: URL[] = [];
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', req => errors.push(req.url()));
  page.on('response', res => { if (res.status() >= 400) errors.push(res.url()); });

  for (const file of readdirSync('dist', { recursive: true, withFileTypes: true })) {
    if (!file.isFile()) continue;
    const path = (file.parentPath + '/' + file.name).replaceAll('\\', '/').slice('dist'.length);
    if (/\.(html|css|js|xml)$/i.test(path)) {
      const source = readFileSync('dist' + path, 'utf8');
      expect(source, path).not.toMatch(/\/BeyondTheScore\/|codesavvy-labs\.github\.io/i);
      for (const match of source.replaceAll('&quot;', '"').matchAll(/url\(\s*['"]?([^'")\s]+)/g)) {
        links.push(new URL(match[1], origin + path));
      }
    }
    if (!path.endsWith('/index.html')) {
      const asset = await request.get(path);
      expect(asset.status(), path).toBe(200);
      expect((await asset.body()).equals(readFileSync('dist' + path)), path).toBeTruthy();
      paths.add(path);
      continue;
    }
    const route = path.slice(0, -'index.html'.length);
    paths.add(route);
    expect((await page.goto(route))?.status(), route).toBe(200);
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', origin + route);
    pages.set(route, await page.locator('[id]').evaluateAll(nodes => nodes.map(n => n.id)));
    const refs = await page.locator('[href], [src]').evaluateAll(nodes =>
      nodes.map(n => n.getAttribute('href') ?? n.getAttribute('src')!));
    for (const ref of refs) links.push(new URL(ref, origin + route));
    await page.evaluate(() => Promise.all([...document.images].map(img => img.decode())));
  }
  expect(pages.has('/')).toBeTruthy();
  for (const url of links) {
    if (![origin, baseURL].includes(url.origin)) continue;
    expect(paths.has(url.pathname), url.href).toBeTruthy();
    if (url.hash) expect(pages.get(url.pathname), url.href).toContain(decodeURIComponent(url.hash.slice(1)));
  }
  expect(errors).toEqual([]);
  console.log(pages.size, 'pages,', paths.size - pages.size, 'assets,', links.length, 'references');
});

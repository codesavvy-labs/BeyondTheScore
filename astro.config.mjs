import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  site: 'https://gobeyondthescore.com',
  base: '/',
  trailingSlash: 'always',
});

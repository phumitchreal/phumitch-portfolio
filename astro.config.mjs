// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: "https://phumitch.space",
  redirects: {
    '/studio_lol': '/',
  },
  // The girlfriend page and the /countdown prank are noindex and shared privately — keep them out of the sitemap.
  integrations: [react(), sitemap({ filter: (page) => !/\/(mygirlfirends|countdown)\b/.test(page) })],
  build: {
    // Inline the 13 kB stylesheet: it no longer blocks the paint, while the
    // styles apply instantly. Fine for the current page size.
    inlineStylesheets: "always",
  },
  vite: {
    plugins: [tailwindcss()],
    // `astro check` and `astro build` get their own cache. Sharing it with a running dev
    // server overwrites its libraries, and pages lose their JavaScript (504 Outdated Optimize Dep).
    cacheDir: process.argv.some((arg) => arg === "check" || arg === "build")
      ? "node_modules/.vite-build"
      : "node_modules/.vite",
  },
});

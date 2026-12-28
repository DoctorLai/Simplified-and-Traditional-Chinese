#!/usr/bin/env node
/**
 * Build script: prepares the tutorial site that CI deploys to GitHub Pages.
 * Copies `docs/` to `dist/site/` and applies the AdSense settings in `docs/site.json`.
 *
 * Usage: `npm run build:site`
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DOCS_DIR = path.join(ROOT, 'docs');

/** Adds the AdSense tag to the page, or removes the page's ad notice while ads are off. */
function renderPage(html, { enabled, client }) {
  if (typeof enabled !== 'boolean') {
    throw new TypeError('docs/site.json: adsense.enabled must be true or false.');
  }
  if (!enabled) {
    return html
      .replace(/\s*<!-- ADSENSE -->/, '')
      .replace(/\s*<!-- AD NOTICE -->[\s\S]*<!-- \/AD NOTICE -->/, '');
  }
  if (!/^ca-pub-\d{16}$/.test(client)) {
    throw new TypeError('docs/site.json: adsense.client must be ca-pub- followed by 16 digits.');
  }
  return html.replace(
    '<!-- ADSENSE -->',
    `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}" crossorigin="anonymous"></script>`
  );
}

function buildSite(outDir) {
  const { adsense } = JSON.parse(fs.readFileSync(path.join(DOCS_DIR, 'site.json'), 'utf8'));
  const html = fs.readFileSync(path.join(DOCS_DIR, 'index.html'), 'utf8');
  const page = renderPage(html, adsense);

  fs.rmSync(outDir, { recursive: true, force: true });
  fs.cpSync(DOCS_DIR, outDir, {
    recursive: true,
    filter: (file) => path.basename(file) !== 'site.json'
  });
  fs.copyFileSync(path.join(ROOT, 'icon.png'), path.join(outDir, 'icon.png'));
  fs.writeFileSync(path.join(outDir, 'index.html'), page);
}

if (require.main === module) {
  const outDir = path.join(ROOT, 'dist', 'site');
  buildSite(outDir);
  console.log(`Created ${path.relative(ROOT, outDir)}`);
}

module.exports = { renderPage, buildSite };

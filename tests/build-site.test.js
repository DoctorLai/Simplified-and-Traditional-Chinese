const fs = require('fs');
const os = require('os');
const path = require('path');
const { renderPage, buildSite } = require('../scripts/build-site.js');

const DOCS_PAGE = path.resolve(__dirname, '..', 'docs', 'index.html');

describe('tutorial site', () => {
  const html = fs.readFileSync(DOCS_PAGE, 'utf8');
  const client = 'ca-pub-1234567890123456';

  it('has the AdSense tag and an ad opt-out link while ads are on', () => {
    const page = renderPage(html, { enabled: true, client });
    expect(page).toContain(`adsbygoogle.js?client=${client}"`);
    expect(page).toContain('href="https://adssettings.google.com/"');
  });

  it('has neither while ads are off, but keeps Google Analytics', () => {
    const page = renderPage(html, { enabled: false, client });
    expect(page).not.toMatch(/adsense|adsbygoogle|adssettings/i);
    expect(page).toContain('src="https://doctorlai.github.io/ga.js"');
  });

  it('rejects invalid AdSense settings', () => {
    expect(() => renderPage(html, { enabled: 'false', client })).toThrow('adsense.enabled');
    expect(() => renderPage(html, { enabled: true, client: 'pub-123' })).toThrow('adsense.client');
  });

  it('publishes the files that the page uses and a sitemap of its canonical URL', () => {
    const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tutorial-site-'));
    try {
      buildSite(outDir);
      const page = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');
      const sitemap = fs.readFileSync(path.join(outDir, 'sitemap.xml'), 'utf8');
      const [, canonical] = page.match(/rel="canonical" href="([^"]+)"/);
      const localFiles = [...page.matchAll(/(?:src|href)="(?!https:|#)([^"]+)"/g)].map((m) => m[1]);

      expect(sitemap).toContain(`<loc>${canonical}</loc>`);
      expect(localFiles.sort()).toEqual(['icon.png', 'popup.png']);
      expect(fs.readdirSync(outDir)).toEqual(expect.arrayContaining(localFiles));
    } finally {
      fs.rmSync(outDir, { recursive: true, force: true });
    }
  });
});

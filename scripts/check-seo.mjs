import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const indexed = process.env.SITE_INDEXING !== 'false';
const origin = process.env.SITE_URL || 'https://officialasit.github.io';
const base = process.env.SITE_BASE || '/';
const path = `/${base.replace(/^\/+|\/+$/g, '')}`.replace(/\/$/, '') + '/';
const canonical = new URL(path, origin).href;
const html = await readFile('dist/index.html', 'utf8');
const robots = await readFile('dist/robots.txt', 'utf8');
const sitemap = await readFile('dist/sitemap.xml', 'utf8');
const lab = await readFile('dist/style-lab/index.html', 'utf8');
const guide = await readFile('dist/guides/install-cricket-26-mods/index.html', 'utf8');
const guideUrl = new URL('guides/install-cricket-26-mods/', canonical).href;
const post = await readFile('dist/blog/introducing-the-extra-cover-sdk/index.html', 'utf8');
const postUrl = new URL('blog/introducing-the-extra-cover-sdk/', canonical).href;
const browserTmp = resolve('.cache/browser-tmp');
await mkdir(browserTmp, { recursive: true });
process.env.TEMP = browserTmp;
process.env.TMP = browserTmp;
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.route('**/*', route => route.abort());
  await page.setContent(html);
  const getMeta = async (attribute, key) => page.locator(`meta[${attribute}="${key}"]`).getAttribute('content');
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), canonical);
  assert.equal(await getMeta('property', 'og:url'), canonical);
  assert.equal(await getMeta('property', 'og:title'), await page.title());
  assert.equal(await getMeta('name', 'twitter:title'), await page.title());
  assert.equal(await getMeta('name', 'description'), await getMeta('property', 'og:description'));
  assert.equal(await getMeta('name', 'description'), await getMeta('name', 'twitter:description'));
  assert.equal(await getMeta('property', 'og:image'), new URL('images/social-preview.jpg', canonical).href);
  assert.equal(await getMeta('name', 'twitter:image'), await getMeta('property', 'og:image'));
  const directives = await getMeta('name', 'robots');
  assert.equal(directives.includes('noindex'), !indexed);
  assert.equal(await page.locator('h1').count(), 1);
  const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph'];
  assert.equal(graph.length, 4);
  assert.equal(new Set(graph.map(node => node['@id'])).size, graph.length);
  const webpage = graph.find(node => Array.isArray(node['@type']) && node['@type'].includes('FAQPage'));
  const questions = await page.locator('.faq-list details').evaluateAll(details => details.map(d => ({ name: d.querySelector('summary').textContent.trim(), answer: d.querySelector('p').textContent.trim() })));
  assert.deepEqual(webpage.mainEntity.map(q => ({ name: q.name, answer: q.acceptedAnswer.text })), questions);
  const apps = graph.filter(node => node['@type'] === 'SoftwareApplication');
  assert.ok(apps.every(node => !node.aggregateRating && !node.offers), 'Do not invent reviews or sale offers');
  assert.ok(apps.every(node => node.downloadUrl?.startsWith('https://github.com/officialasit/extracover-releases/releases/download/')), 'Download URLs must point at published release assets');
  const pageDownloads = await page.locator('a[data-download-dialog]').evaluateAll(links => links.map(a => a.href));
  assert.ok(apps.every(node => pageDownloads.includes(node.downloadUrl)), 'Schema download URLs must match the page');
  assert.ok(graph.every(node => node['@id'].startsWith(canonical)));
  const brokenAnchors = await page.locator('a[href^="#"]').evaluateAll(links => links.filter(a => !document.getElementById(a.hash.slice(1))).map(a => a.hash));
  assert.deepEqual(brokenAnchors, []);
  const parsedSitemap = await page.evaluate(xml => {
    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    return { errors: doc.querySelectorAll('parsererror').length, urls: [...doc.querySelectorAll('loc')].map(e => e.textContent) };
  }, sitemap);
  assert.equal(parsedSitemap.errors, 0);
  assert.deepEqual(parsedSitemap.urls, indexed ? [canonical, guideUrl, new URL('privacy/', canonical).href, postUrl, new URL('docs/', canonical).href] : []);
  assert.ok(robots.includes('Allow: /'));
  assert.equal(robots.includes(`Sitemap: ${new URL('sitemap.xml', canonical).href}`), indexed);
  assert.equal(await page.locator('link[rel="sitemap"]').count(), indexed ? 1 : 0);
  await page.setContent(guide);
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), guideUrl);
  assert.equal(await getMeta('property', 'og:url'), guideUrl);
  assert.equal(await getMeta('property', 'og:title'), await page.title());
  assert.equal(await getMeta('name', 'description'), await getMeta('property', 'og:description'));
  assert.equal((await getMeta('name', 'robots')).includes('noindex'), !indexed);
  assert.equal(await page.locator('h1').count(), 1);
  const guideGraph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph'];
  assert.ok(guideGraph.every(node => node['@id'].startsWith(guideUrl)));
  const guideFaq = guideGraph.find(node => node['@type'] === 'FAQPage');
  const guideQuestions = await page.locator('.guide-faq details').evaluateAll(details => details.map(d => ({ name: d.querySelector('summary').textContent.trim(), answer: d.querySelector('p').textContent.trim() })));
  assert.deepEqual(guideFaq.mainEntity.map(q => ({ name: q.name, answer: q.acceptedAnswer.text })), guideQuestions);
  const guideAnchors = await page.locator('a[href^="#"]').evaluateAll(links => links.filter(a => !document.getElementById(a.hash.slice(1))).map(a => a.hash));
  assert.deepEqual(guideAnchors, []);
  await page.setContent(post);
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), postUrl);
  assert.equal(await getMeta('property', 'og:title'), await page.title());
  assert.equal(await getMeta('name', 'description'), await getMeta('property', 'og:description'));
  assert.equal(await page.locator('h1').count(), 1);
  assert.equal(JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph'][0].headline, await page.locator('h1').textContent());
  // every page of this site the post links to is in the build
  for (const href of await page.locator('main a').evaluateAll(links => links.map(a => a.getAttribute('href')))) {
    if (!href.startsWith(path)) continue;
    await readFile(`dist/${href.slice(path.length).split('#')[0]}index.html`).catch(() => assert.fail(`the post links to ${href}, which is not in the build`));
  }
  // one Discord invite on every page, the one in src/lib/seo.ts
  const invite = /discordInviteUrl = '(https:\/\/discord\.gg\/[A-Za-z0-9]+)'/.exec(await readFile('src/lib/seo.ts', 'utf8'))[1];
  for (const file of ['', 'guides/install-cricket-26-mods/', 'privacy/', 'blog/introducing-the-extra-cover-sdk/']) {
    const found = new Set((await readFile(`dist/${file}index.html`, 'utf8')).match(/https:\/\/discord\.gg\/[A-Za-z0-9]+/g));
    assert.deepEqual([...found], [invite], `Discord links on /${file}`);
  }
  await page.setContent(lab);
  assert.match(await getMeta('name', 'robots'), /noindex/);
  const image = await sharp('public/images/social-preview.jpg').metadata();
  assert.equal(image.width, 1200);
  assert.equal(image.height, 630);
  console.log(`PASS: ${indexed ? 'indexed' : 'staging'} SEO metadata, canonical/base path, social image, FAQ/schema parity, install guide, sitemap, robots and internal anchors.`);
} finally { await browser.close(); }

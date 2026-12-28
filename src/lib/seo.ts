export const pageTitle = 'Extra Cover — Cricket 26 Mod Manager for Windows';
export const pageDescription = 'Download Extra Cover, the free Cricket 26 mod manager for Windows on Steam and the Xbox App. Install community packs in one click. Free open beta.';

import { releases } from '../data/releases';

// The Discord invite, for every page. It must be one that never expires (the
// app and Pack Studio use the same): scripts/check-seo.mjs refuses a second one.
export const discordInviteUrl = 'https://discord.gg/zfvrW5uDj9';

// Production pages can be indexed. Set SITE_INDEXING=false for staging builds.
export const indexingEnabled = import.meta.env.PROD && import.meta.env.SITE_INDEXING !== 'false';

export function siteUrls(site: URL | undefined, base = import.meta.env.BASE_URL) {
  if (!site) throw new Error('Configure Astro site before generating SEO metadata.');
  const path = `/${base.replace(/^\/+|\/+$/g, '')}`.replace(/\/$/, '') + '/';
  const home = new URL(path, site).href;
  return {
    home,
    sitemap: new URL('sitemap.xml', home).href,
    socialImage: new URL('images/social-preview.jpg', home).href,
    logo: new URL('images/brand-icon.png', home).href,
    installGuide: new URL(installGuide.path, home).href,
    privacy: new URL(privacyPage.path, home).href,
    sdkPost: new URL(sdkPost.path, home).href,
    sdkSocialImage: new URL('images/blog/sdk-social.jpg', home).href,
    docs: new URL('docs/', home).href,
  };
}

export const installGuide = {
  path: 'guides/install-cricket-26-mods/',
  title: 'How to Install Mods in Cricket 26 on PC — Extra Cover Guide',
  headline: 'How to install mods in Cricket 26 on PC',
  description: 'How to install Cricket 26 mods on Windows through Steam or the Xbox App with Extra Cover: download the free app, get a pack, install it in one click, undo it, and fix common problems.',
  published: '2026-10-08',
  modified: '2026-10-24',
};

// The privacy policy the apps link to (privacy/). Keep it in step with what
// the apps send.
export const privacyPage = {
  path: 'privacy/',
  title: 'Privacy Policy — Extra Cover',
  headline: 'Privacy policy',
  description: 'What Extra Cover and Pack Studio send over the internet and why: anonymous counts, optional usage with a random ID, approximate location, reports you choose to send, your account, likes and comments, and what stays on your PC.',
  modified: '2026-12-29',
};

// The SDK's launch post. Set both dates on the day it goes out.
export const sdkPost = {
  path: 'blog/introducing-the-extra-cover-sdk/',
  title: 'Introducing the Extra Cover SDK — Build Mods for Cricket 26',
  headline: 'Introducing the Extra Cover SDK',
  description: 'Add your own code to Cricket 26: write Lua, test it without the game, try it in your own matches, and publish it for every Extra Cover player. Now in open beta.',
  published: '2026-12-23',
  modified: '2026-12-23',
};

export function postStructuredData(urls: ReturnType<typeof siteUrls>) {
  const page = urls.sdkPost;
  const org = { '@type': 'Organization', name: 'Extra Cover', url: urls.home, logo: { '@type': 'ImageObject', url: urls.logo } };
  return {
    '@context': 'https://schema.org',
    '@graph': [{
      '@type': 'BlogPosting', '@id': `${page}#article`,
      headline: sdkPost.headline, description: sdkPost.description,
      url: page, mainEntityOfPage: page, inLanguage: 'en',
      datePublished: sdkPost.published, dateModified: sdkPost.modified,
      image: urls.sdkSocialImage, author: org, publisher: org,
      isPartOf: { '@id': `${urls.home}#website` },
    }],
  };
}

// Sitemap lastmod values. Update when a page's content meaningfully changes;
// never stamp the build time.
export const homeModified = '2026-12-23';

export function guideStructuredData(urls: ReturnType<typeof siteUrls>, faqs: string[][]) {
  const page = urls.installGuide;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle', '@id': `${page}#article`,
        headline: installGuide.headline, description: installGuide.description,
        url: page, mainEntityOfPage: page, inLanguage: 'en',
        datePublished: installGuide.published, dateModified: installGuide.modified,
        image: urls.socialImage,
        author: { '@type': 'Organization', name: 'Extra Cover', url: urls.home },
        publisher: { '@type': 'Organization', name: 'Extra Cover', url: urls.home, logo: { '@type': 'ImageObject', url: urls.logo } },
        isPartOf: { '@id': `${urls.home}#website` },
        about: { '@id': `${urls.home}#software` },
      },
      {
        '@type': 'FAQPage', '@id': `${page}#faq`, url: page, inLanguage: 'en',
        isPartOf: { '@id': `${page}#article` },
        mainEntity: faqs.map(([question, answer]) => ({
          '@type': 'Question', name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      },
      {
        '@type': 'BreadcrumbList', '@id': `${page}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Extra Cover', item: urls.home },
          { '@type': 'ListItem', position: 2, name: 'Install mods in Cricket 26', item: page },
        ],
      },
    ],
  };
}

export function structuredData(urls: ReturnType<typeof siteUrls>, faqs: string[][]) {
  const software = `${urls.home}#software`;
  const studio = `${urls.home}#studio-software`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite', '@id': `${urls.home}#website`,
        name: 'Extra Cover', url: urls.home, inLanguage: 'en',
      },
      {
        '@type': ['WebPage', 'FAQPage'], '@id': `${urls.home}#webpage`,
        url: urls.home, name: pageTitle, description: pageDescription,
        inLanguage: 'en', isPartOf: { '@id': `${urls.home}#website` },
        about: [{ '@id': software }, { '@id': studio }],
        primaryImageOfPage: { '@type': 'ImageObject', url: urls.socialImage, width: 1200, height: 630 },
        mainEntity: faqs.map(([question, answer]) => ({
          '@type': 'Question', name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      },
      {
        '@type': 'SoftwareApplication', '@id': software,
        name: 'Extra Cover', url: `${urls.home}#extra-cover`, image: urls.logo,
        applicationCategory: 'UtilitiesApplication', operatingSystem: 'Windows',
        isAccessibleForFree: true,
        description: 'Extra Cover is an independent, free-to-use Windows mod manager for Cricket 26 on Steam or the Xbox App. It installs compatible .c26pack files after initial setup. Free open beta.',
        softwareVersion: releases.extraCover.version,
        downloadUrl: releases.extraCover.url, releaseNotes: releases.extraCover.notes,
        softwareRequirements: 'Windows 10 or 11 and Cricket 26 installed through Steam or the Xbox App.',
      },
      {
        '@type': 'SoftwareApplication', '@id': studio,
        name: 'Pack Studio', url: `${urls.home}#pack-studio`,
        applicationCategory: 'DesignApplication', operatingSystem: 'Windows',
        isAccessibleForFree: true,
        description: 'Pack Studio is the free, optional Cricket 26 texture-pack creator. Export supported textures as PNGs, edit them in your own image editor, then build a .c26pack for Extra Cover. Free open beta.',
        softwareVersion: releases.packStudio.version,
        downloadUrl: releases.packStudio.url, releaseNotes: releases.packStudio.notes,
        softwareRequirements: 'Windows 10 or 11, Cricket 26 installed through Steam or the Xbox App, and an image editor. Keep exported filenames, dimensions, and transparency.',
      },
    ],
  };
}

export function escapeXml(value: string) {
  return value.replace(/[<>&"']/g, char => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[char]!);
}

import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  output: 'static',
  site: process.env.SITE_URL || 'https://officialasit.github.io',
  base: process.env.SITE_BASE || '/',
  devToolbar: { enabled: false },
  integrations: [
    // The SDK documentation at /docs/ (Starlight: search, dark mode, sidebar).
    // The landing page and its other pages are untouched Astro pages.
    starlight({
      title: 'Extra Cover SDK',
      description: 'Build features for Cricket 26: write Lua, test it without the game, try it in yours, publish it on GameBanana.',
      logo: { src: './src/assets/docs/brand-icon.png', alt: 'Extra Cover' },
      favicon: '/favicon.svg',
      disable404Route: true,
      customCss: ['@fontsource-variable/inter', '@fontsource-variable/jetbrains-mono', './src/styles/docs.css'],
      social: [
        { icon: 'discord', label: 'Discord', href: 'https://discord.gg/zfvrW5uDj9' },
        { icon: 'github', label: 'Extra Cover downloads', href: 'https://github.com/officialasit/extracover-releases' },
      ],
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
      expressiveCode: { themes: ['github-dark-default', 'github-light-default'], styleOverrides: { borderRadius: '8px', frames: { shadowColor: 'transparent' } }, defaultProps: { wrap: true } },
      sidebar: [
        { label: 'Start here', items: [
          { label: 'Overview', link: '/docs/' },
          'docs/start/introduction', 'docs/start/installation', 'docs/start/quick-start', 'docs/start/tutorial',
        ] },
        { label: 'Guides', items: [{ autogenerate: { directory: 'docs/guides' } }] },
        { label: 'Reference', items: [{ autogenerate: { directory: 'docs/reference' } }] },
        { label: 'Examples', collapsed: true, items: [{ autogenerate: { directory: 'docs/examples' } }] },
        { label: 'Resources', items: [{ autogenerate: { directory: 'docs/resources' } }] },
      ],
    }),
  ],
});

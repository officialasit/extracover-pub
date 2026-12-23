// The SDK documentation (/docs/), built with Starlight. Pages under
// src/content/docs/docs/: the hand-written start pages, and the rest generated
// from the SDK repository by scripts/sync-sdk-docs.mjs.
import { defineCollection } from 'astro:content';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
  docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }),
};

import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'SplitEasy — Split expenses without the awkwardness',
    short_name: 'SplitEasy',
    description:
      'The elegant way to split shared expenses with friends, roommates and groups.',
    start_url: '/dashboard',
    display: 'standalone',
    background_color: '#0f1311',
    theme_color: '#1FC9A0',
    icons: [
      // TODO (Phase 5 PWA): add 192x192 and 512x512 PNG icons for full installability.
      { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
    ],
  };
}

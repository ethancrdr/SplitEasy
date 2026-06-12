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
      { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}

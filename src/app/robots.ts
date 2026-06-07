import type { MetadataRoute } from 'next';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://spliteasy.app';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Authenticated, user-specific areas should not be crawled.
      disallow: ['/dashboard', '/trips', '/balances', '/activity', '/profile', '/settings', '/api', '/invite'],
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}

import type { MetadataRoute } from 'next';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://spliteasy.app';

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ['', '/login', '/signup', '/privacy', '/terms'];
  return routes.map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: 'monthly',
    priority: route === '' ? 1 : 0.6,
  }));
}

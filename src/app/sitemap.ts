import type { MetadataRoute } from 'next';
import { getPostsByType } from '@/lib/content';
import { getAllNeighborhoodSlugs } from '@/lib/neighborhoods';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://www.firstmovernyc.com';

  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl },
    { url: `${baseUrl}/open` },
    { url: `${baseUrl}/open-data` },
    { url: `${baseUrl}/open-data/rent-stabilized-sources` },
    { url: `${baseUrl}/reports` },
    { url: `${baseUrl}/resources` },
    { url: `${baseUrl}/newsletter` },
    { url: `${baseUrl}/about` },
    { url: `${baseUrl}/blog` },
    { url: `${baseUrl}/neighborhoods` },
    { url: `${baseUrl}/tools/find-your-neighborhood` },
    { url: `${baseUrl}/tools/guess-the-rent` },
    { url: `${baseUrl}/tools/rent-check` },
    { url: `${baseUrl}/tools/notification-forecast` },
  ];

  const blogPosts = getPostsByType('blog').map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.frontmatter.updatedAt || post.frontmatter.date),
  }));

  const reports = getPostsByType('report').map((post) => ({
    url: `${baseUrl}/reports/${post.slug}`,
    lastModified: new Date(post.frontmatter.date),
  }));

  const neighborhoods = getAllNeighborhoodSlugs().map((slug) => ({
    url: `${baseUrl}/neighborhoods/${slug}`,
    changeFrequency: 'daily' as const,
  }));

  return [...staticPages, ...blogPosts, ...reports, ...neighborhoods];
}

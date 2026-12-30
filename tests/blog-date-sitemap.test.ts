import { expect, test } from 'bun:test';
import { blogDateLabel, formatBlogDate } from '../src/lib/blog-date';
import { getPostsByType } from '../src/lib/content';
import { getAllNeighborhoodSlugs } from '../src/lib/neighborhoods';
import sitemap from '../src/app/sitemap';

test('updated blog shows the actual revision date, unchanged blog shows publication date', () => {
  expect(blogDateLabel('2026-03-17', '2026-12-28')).toEqual({date: '2026-12-28', updated: true});
  expect(blogDateLabel('2026-03-17')).toEqual({date: '2026-03-17', updated: false});
  expect(blogDateLabel('2026-03-17', '2026-03-17')).toEqual({date: '2026-03-17', updated: false});
  expect(formatBlogDate('2026-12-28')).toBe('Dec 28, 2026');
});

test('sitemap retains all route URLs and uses real content dates only', () => {
  const entries = sitemap();
  const base = 'https://www.firstmovernyc.com';
  const staticPaths = ['', '/open', '/open-data', '/open-data/rent-stabilized-sources', '/reports', '/resources', '/newsletter', '/about', '/blog', '/neighborhoods', '/tools/find-your-neighborhood', '/tools/guess-the-rent', '/tools/rent-check', '/tools/notification-forecast'];
  const expected = [
    ...staticPaths.map(path => base + path),
    ...getPostsByType('blog').map(p => base + '/blog/' + p.slug),
    ...getPostsByType('report').map(p => base + '/reports/' + p.slug),
    ...getAllNeighborhoodSlugs().map(slug => base + '/neighborhoods/' + slug),
  ];
  expect(entries.map(e => e.url).sort()).toEqual(expected.sort());
  expect(new Set(entries.map(e => e.url)).size).toBe(entries.length);
  for (const e of entries) {
    if (staticPaths.some(p => e.url === base + p) || e.url.startsWith(base + '/neighborhoods/')) expect(e.lastModified).toBeUndefined();
  }
  for (const p of getPostsByType('blog')) {
    expect(entries.find(e => e.url === base+'/blog/'+p.slug)?.lastModified).toEqual(new Date(p.frontmatter.updatedAt || p.frontmatter.date));
  }
  for (const p of getPostsByType('report')) {
    expect(entries.find(e => e.url === base+'/reports/'+p.slug)?.lastModified).toEqual(new Date(p.frontmatter.date));
  }
});

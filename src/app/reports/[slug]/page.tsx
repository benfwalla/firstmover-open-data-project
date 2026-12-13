import { compileMDXContent } from '@/lib/mdx';
import { getPostBySlug, getAllSlugs } from '@/lib/content';
import {
  DataTable,
  DataAttribution,
  PriceTrendsChart,
  NeighborhoodMap,
} from '@/components/mdx-components';
import { notFound } from 'next/navigation';
import fs from 'fs';
import path from 'path';

interface ReportPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllSlugs()
    .filter(({ type }) => type === 'report')
    .map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ReportPageProps) {
  const { slug } = await params;
  const post = getPostBySlug('report', slug);
  if (!post) return { title: 'Report Not Found' };

  return {
    title: `${post.frontmatter.title} · FirstMover Open Data Project`,
    description: post.frontmatter.description,
    alternates: { canonical: `/reports/${slug}` },
    openGraph: {
      url: `/reports/${slug}`,
      type: 'article',
      ...(post.frontmatter.ogImage ? { images: [{ url: post.frontmatter.ogImage, width: 1200, height: 630 }] } : {}),
    },
    ...(post.frontmatter.ogImage ? {
      twitter: { card: 'summary_large_image', images: [post.frontmatter.ogImage] },
    } : {}),
  };
}

export default async function ReportPage({ params }: ReportPageProps) {
  const { slug } = await params;
  const post = getPostBySlug('report', slug);
  if (!post) notFound();

  const dataPath = path.join(process.cwd(), 'src', 'data', `${slug}-data.json`);
  if (!fs.existsSync(dataPath)) notFound();
  const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

  const neighborhoodData = data.topNeighborhoods.slice(0, 20).map((n: any, i: number) => {
    const change = data.neighborhoodChanges.find((c: any) => c.area_name === n.area_name);
    return {
      rank: i + 1,
      neighborhood: n.area_name,
      listings: parseInt(n.listing_count as string),
      median_rent: n.median_rent,
      price_change: change?.price_change || 0,
      pct_change: change?.pct_change || 0,
    };
  });

  const Content = await compileMDXContent(post.content, {
    PriceTrendsChart: (props: any) => (
      <div className="chart-wrapper" style={{ margin: '32px 0' }}>
        <PriceTrendsChart
          data={data.monthlyTrends}
          monthlyTrendsWithBedrooms={data.monthlyTrendsWithBedrooms}
          {...props}
        />
        <div style={{ fontSize: '12px', color: '#aaa', textAlign: 'right', marginTop: '8px' }}>Powered by data provided by FirstMover</div>
      </div>
    ),
    NeighborhoodMap: (props: any) => (
      <div style={{ margin: '32px 0' }}>
        <div className="map-container">
          <NeighborhoodMap data={data.geoData} {...props} />
        </div>
        <div style={{ fontSize: '12px', color: '#aaa', textAlign: 'right', marginTop: '8px' }}>Powered by data provided by FirstMover</div>
      </div>
    ),
    DataTable: (props: any) => (
      <DataTable data={neighborhoodData} {...props} />
    ),
    DataAttribution,
  });

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.frontmatter.title,
    description: post.frontmatter.description,
    datePublished: post.frontmatter.date,
    dateModified: post.frontmatter.date,
    image: new URL(post.frontmatter.ogImage || '/og-image.png', 'https://www.firstmovernyc.com').href,
    author: {
      '@type': 'Organization',
      name: 'FirstMover',
      url: 'https://www.firstmovernyc.com',
    },
    publisher: {
      '@type': 'Organization',
      name: 'FirstMover',
      logo: {
        '@type': 'ImageObject',
        url: 'https://www.firstmovernyc.com/logo.svg',
      },
    },
    mainEntityOfPage: `https://www.firstmovernyc.com/reports/${slug}`,
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.firstmovernyc.com' },
      { '@type': 'ListItem', position: 2, name: 'Reports', item: 'https://www.firstmovernyc.com/reports' },
      { '@type': 'ListItem', position: 3, name: post.frontmatter.title },
    ],
  };

  return (
    <div className="publication-section narrow">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([articleJsonLd, breadcrumbJsonLd]) }}
      />
      <div className="section-header" style={{ marginBottom: '48px' }}>
        <h1 className="section-title" style={{ fontSize: '40px' }}>{post.frontmatter.title}</h1>
        {post.frontmatter.description && (
          <p className="section-subtitle">{post.frontmatter.description}</p>
        )}
      </div>

      <article className="report-narrative">
        <Content />
      </article>
    </div>
  );
}

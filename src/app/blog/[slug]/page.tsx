import { compileMDXContent } from '@/lib/mdx';
import { getPostBySlug, getAllSlugs } from '@/lib/content';
import {
  StatCards,
  DataTable,
  ListingCard,
  DataAttribution,
  PriceTrendsChart,
  NeighborhoodMap,
} from '@/components/mdx-components';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { AppDownloadCTA } from '@/components/AppDownloadCTA';
import { MoveDatePlanner } from '@/components/MoveDatePlanner';
import { RegistrationArchiveChart, RegistrationRevisionsChart, StabilizedStockFlowChart } from '@/components/RentStabilizationHistoryCharts';

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = getAllSlugs();
  return slugs
    .filter(({ type }) => type === 'blog')
    .map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: BlogPostPageProps) {
  const resolvedParams = await params;
  const post = getPostBySlug('blog', resolvedParams.slug);

  if (!post) {
    return {
      title: 'Post Not Found | FirstMover Data'
    };
  }

  return {
    title: `${post.frontmatter.title} · FirstMover Open Data Project`,
    description: post.frontmatter.description,
    alternates: { canonical: `/blog/${resolvedParams.slug}` },
    openGraph: {
      url: `/blog/${resolvedParams.slug}`,
      type: 'article',
      images: [post.frontmatter.ogImage || '/og-image.png'],
    },
    twitter: {
      card: 'summary_large_image',
      images: [post.frontmatter.ogImage || '/og-image.png'],
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const resolvedParams = await params;
  const post = getPostBySlug('blog', resolvedParams.slug);

  if (!post) {
    notFound();
  }

  const Content = await compileMDXContent(post.content, {
    StatCards,
    DataTable,
    ListingCard,
    DataAttribution,
    PriceTrendsChart,
    NeighborhoodMap,
    MoveDatePlanner,
    RegistrationArchiveChart,
    RegistrationRevisionsChart,
    StabilizedStockFlowChart,
  });

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.frontmatter.title,
    description: post.frontmatter.description,
    datePublished: post.frontmatter.date,
    dateModified: post.frontmatter.updatedAt || post.frontmatter.date,
    image: 'https://www.firstmovernyc.com/og-image.png',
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
    mainEntityOfPage: `https://www.firstmovernyc.com/blog/${resolvedParams.slug}`,
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.firstmovernyc.com' },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://www.firstmovernyc.com/blog' },
      { '@type': 'ListItem', position: 3, name: post.frontmatter.title },
    ],
  };

  return (
    <div className="publication-section narrow">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([
          articleJsonLd,
          breadcrumbJsonLd,
          ...(post.frontmatter.faq ? [{
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: post.frontmatter.faq.map((item: { q: string; a: string }) => ({
              '@type': 'Question',
              name: item.q,
              acceptedAnswer: { '@type': 'Answer', text: item.a },
            })),
          }] : []),
        ]) }}
      />
      <div className="container">
        {/* Header */}
        <div style={{ marginBottom: '48px' }}>
          <h1 className="section-title" style={{ fontSize: '36px' }}>
            {post.frontmatter.title}
          </h1>
          <p className="section-subtitle" style={{ textAlign: 'left' }}>
            {post.frontmatter.description}
          </p>
          <div style={{
            fontSize: '14px',
            color: '#888',
            display: 'flex',
            gap: '16px',
            marginTop: '16px'
          }}>
            <span>{new Date(post.frontmatter.date).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}</span>
            {post.frontmatter.readTime && (
              <>
                <span>•</span>
                <span>{post.frontmatter.readTime}</span>
              </>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="report-narrative">
          <Content />
        </div>

        <AppDownloadCTA />

        {/* Footer Navigation */}
        <div style={{
          background: 'var(--light-gray)',
          padding: '24px',
          borderRadius: '12px',
          marginTop: '48px',
          textAlign: 'center'
        }}>
          <p style={{ margin: '0 0 4px 0', fontSize: '16px', fontWeight: 600 }}>
            Get new posts in your inbox
          </p>
          <p style={{ margin: '0 0 16px 0', fontSize: '14px', color: '#666' }}>
            Monthly updates on NYC rent trends and neighborhood data.
          </p>
          <Link href="/newsletter" className="cta-button" style={{ fontSize: '14px', padding: '10px 24px', background: 'var(--text)', marginRight: '12px' }}>
            Subscribe
          </Link>
          <Link href="/blog" className="cta-button-secondary" style={{ fontSize: '14px', padding: '10px 24px' }}>
            More Posts
          </Link>
        </div>
      </div>
    </div>
  );
}


import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  getPostBySlug,
  getAllPosts,
  formatBlogDate,
} from "@/lib/blog";
import { BRAND, SITE_URL } from "@/lib/constants";
import { JsonLd, absoluteUrl } from "@/lib/seo";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata(
  { params }: Props
): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) notFound();

  const url = `${SITE_URL}/blog/${post.slug}`;

  return {
    title: { absolute: post.seoTitle },
    description: post.seoDescription,
    alternates: { canonical: url },
    authors: [{ name: post.author }],
    openGraph: {
      type: "article",
      locale: "en_LK",
      siteName: BRAND.name,
      title: post.ogTitle || post.seoTitle,
      description: post.ogDescription || post.seoDescription,
      url,
      publishedTime: post.date,
      modifiedTime: post.updatedDate || post.date,
      section: post.category,
      tags: post.tags,
      ...(post.featuredImage ? {
        images: [{
          url: absoluteUrl(post.featuredImage),
          alt: post.featuredImageAlt || post.title,
        }],
      } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: post.ogTitle || post.seoTitle,
      description: post.ogDescription || post.seoDescription,
      ...(post.featuredImage ? {
        images: [absoluteUrl(post.featuredImage)],
      } : {}),
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) notFound();

  const url = `${SITE_URL}/blog/${post.slug}`;

  const relatedPosts = getAllPosts()
    .filter((item) => item.slug !== slug)
    .sort((a, b) =>
      Number(b.category === post.category) -
      Number(a.category === post.category)
    )
    .slice(0, 3);

  return (
    <article className="container-x pb-24 pt-40">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: post.title,
        description: post.seoDescription,
        datePublished: post.date,
        dateModified: post.updatedDate || post.date,
        mainEntityOfPage: url,
        author: {
          "@type": post.author === BRAND.name
            ? "Organization" : "Person",
          name: post.author,
        },
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
        ...(post.featuredImage ? {
          image: [absoluteUrl(post.featuredImage)],
        } : {}),
      }} />

      <div className="mx-auto max-w-4xl">

        <nav aria-label="Breadcrumb" className="text-sm text-mist">
          <Link href="/">Home</Link>
          {" / "}
          <Link href="/blog" className="text-gold">Blog</Link>
        </nav>

        <p className="eyebrow mt-10 text-gold">
          {post.category}
        </p>

        <h1 className="display mt-5 text-3xl leading-tight md:text-5xl lg:text-6xl">
          {post.title}
        </h1>

        <p className="mt-6 text-sm text-mist">
          {post.author}
          {" · "}
          <time dateTime={post.date}>
            {formatBlogDate(post.date)}
          </time>
          {" · "}
          {post.readingTime} min read
        </p>

        {post.featuredImage && (
          <div className="relative mt-10 aspect-video overflow-hidden">
            <Image
              src={post.featuredImage}
              alt={post.featuredImageAlt || post.title}
              fill
              priority
              sizes="(max-width: 900px) 100vw, 900px"
              className="object-cover"
            />
          </div>
        )}

        <div className="blog-content mt-12">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            skipHtml
            components={{
              h1: ({ children }) => <h2>{children}</h2>,
              table: ({ children }) => (
                <div className="overflow-x-auto">
                  <table>{children}</table>
                </div>
              ),
            }}
          >
            {post.content}
          </ReactMarkdown>
        </div>

        <section className="mt-16 border border-line p-8">
          <h2 className="display text-3xl">
            Find your next property with Panthera
          </h2>

          <p className="mt-4 text-mist">
            Explore our property portfolio or arrange
            a private consultation.
          </p>

          <div className="mt-6 flex flex-wrap gap-4">
            <Link href="/properties" className="btn">
              Explore properties
            </Link>
            <Link href="/contact" className="btn btn-gold">
              Contact us
            </Link>
          </div>
        </section>

        {relatedPosts.length > 0 && (
          <section className="mt-16">
            <h2 className="display text-4xl">
              Related articles
            </h2>

            {relatedPosts.map((item) => (
              <Link
                key={item.slug}
                href={`/blog/${item.slug}`}
                className="mt-5 block border-b border-line pb-5 text-gold"
              >
                {item.title}
              </Link>
            ))}
          </section>
        )}

        <Link href="/blog" className="mt-12 inline-block text-gold">
          ← Back to all articles
        </Link>

      </div>
    </article>
  );
}

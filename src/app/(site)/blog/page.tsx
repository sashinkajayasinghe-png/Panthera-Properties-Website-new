
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getAllPosts, formatBlogDate } from "@/lib/blog";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata(): Metadata {
  return {
    ...pageMetadata(
      "Colombo Real Estate Blog",
      "Explore property guides, neighbourhood insights and real estate market updates from Panthera Properties in Colombo, Sri Lanka.",
      "/blog"
    ),
    ...(getAllPosts().length === 0
      ? { robots: { index: false, follow: true } }
      : {}),
  };
}

export default function BlogPage() {
  const posts = getAllPosts();

  return (
    <section className="container-x min-h-screen pb-24 pt-40">
      <p className="eyebrow mb-5 text-gold">
        Panthera Insights
      </p>

      <h1 className="display text-5xl md:text-7xl">
        Real Estate Insights
      </h1>

      <p className="mt-6 max-w-2xl leading-relaxed text-mist">
        Discover property guides, neighbourhood insights
        and perspectives on Colombo's real estate market.
      </p>

      <div className="mt-16 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <article
            key={post.slug}
            className="group overflow-hidden border border-line"
          >
            <Link href={`/blog/${post.slug}`} className="block h-full">
              {post.featuredImage && (
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image
                    src={post.featuredImage}
                    alt={post.featuredImageAlt || post.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
              )}

              <div className="p-6">
                <p className="eyebrow text-gold">
                  {post.category}
                </p>

                <h2 className="display mt-4 text-3xl">
                  {post.title}
                </h2>

                <p className="mt-4 text-sm leading-relaxed text-mist">
                  {post.excerpt}
                </p>

                <p className="mt-6 text-xs text-mist">
                  {formatBlogDate(post.date)}
                  {" · "}
                  {post.readingTime} min read
                </p>

                <p className="mt-6 text-sm text-gold">
                  Read article →
                </p>
              </div>
            </Link>
          </article>
        ))}
      </div>

      {posts.length === 0 && (
        <p className="mt-10 text-mist">
          Our latest insights are coming soon.
        </p>
      )}
    </section>
  );
}

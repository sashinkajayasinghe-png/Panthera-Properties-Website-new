
import "server-only";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

const BlogSchema = z.object({
  title: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  metaTitle: z.string().min(1),
  metaDescription: z.string().min(1),
  excerpt: z.string().min(1).optional(),
  primaryKeyword: z.string().optional(),
  secondaryKeywords: z.array(z.string()).default([]),
  author: z.string().default("Panthera Properties"),
  publishedAt: z.iso.date(),
  updatedAt: z.iso.date().optional(),
  category: z.string().default("Real Estate"),
  tags: z.array(z.string()).default([]),
  featuredImage: z.string().optional(),
  featuredImageAlt: z.string().optional(),
  openGraph: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
  }).optional(),
  draft: z.boolean().default(true),
});

export type BlogPost = z.infer<typeof BlogSchema> & {
  content: string;
  readingTime: number;
  date: string;
  updatedDate?: string;
  seoTitle: string;
  seoDescription: string;
  ogTitle?: string;
  ogDescription?: string;
};

export function getAllPosts(): BlogPost[] {
  if (!fs.existsSync(BLOG_DIR)) return [];

  const today = new Date(Date.now() + 19800000)
    .toISOString()
    .slice(0, 10);

  return fs.readdirSync(BLOG_DIR)
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const raw = fs.readFileSync(
        path.join(BLOG_DIR, file),
        "utf8"
      );

      const { data, content } = matter(raw);
     const result = BlogSchema.safeParse(data);

if (!result.success) {
  console.error(`Invalid blog metadata: ${file}`, result.error);
  return null;
}

const metadata = result.data;

      if (file !== `${metadata.slug}.md`) {
        throw new Error(
          `Blog filename and slug do not match: ${file}`
        );
      }

      const image = metadata.featuredImage;

      if (image && !/^(\/blog\/)?[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp|avif)$/i.test(image)) {
        throw new Error(`Invalid featured image: ${file}`);
      }

      return {
        ...metadata,
        excerpt: metadata.excerpt ?? metadata.metaDescription,
        date: metadata.publishedAt,
        updatedDate: metadata.updatedAt,
        seoTitle: metadata.metaTitle,
        seoDescription: metadata.metaDescription,
        ogTitle: metadata.openGraph?.title,
        ogDescription: metadata.openGraph?.description,
        featuredImage: image
          ? image.startsWith("/blog/")
            ? image
            : `/blog/${image}`
          : undefined,
        content: content.replace(/^\s*# [^\r\n]+\r?\n/, "").trim(),
        readingTime: Math.max(
          1,
          Math.ceil(content.trim().split(/\s+/).length / 200)
        ),
      };
    })
    .filter((post) => post !== null)
.filter((post) => !post.draft && post.date <= today)
.sort((a, b) => b.date.localeCompare(a.date));

}

export function getPostBySlug(slug: string) {
  return getAllPosts().find((post) => post.slug === slug);
}

export function formatBlogDate(date: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date));
}

import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { getLocalPropertyDirectory } from "@/lib/local-property-search";
import { CATEGORIES, SITE_URL } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [properties, hoods, directory] = await Promise.all([
    prisma.property.findMany({ where: { published: true, isSample: false }, select: { slug: true, updatedAt: true } }),
    prisma.neighborhood.findMany({ select: { slug: true, updatedAt: true } }),
    getLocalPropertyDirectory(),
  ]);
  const statics = ["", "/properties", "/neighborhoods", "/about", "/contact", "/privacy"].map((p) => ({
    url: `${SITE_URL}${p}`,
    changeFrequency: p === "" || p === "/properties" ? ("daily" as const) : ("monthly" as const),
    priority: p === "" ? 1 : 0.7,
  }));
  const entries: MetadataRoute.Sitemap = [
    ...statics,
    ...CATEGORIES.map((c) => ({ url: `${SITE_URL}/collections/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...hoods.map((h) => ({ url: `${SITE_URL}/neighborhoods/${h.slug}`, lastModified: h.updatedAt, changeFrequency: "weekly" as const, priority: 0.6 })),
    ...directory.flatMap((hood) => hood.searches.map(({ href }) => ({ url: `${SITE_URL}${href}` }))),
    ...properties.map((p) => ({ url: `${SITE_URL}/properties/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.9 })),
  ];
  // Next 15 inserts each URL directly into the XML <loc> element.
  return entries.map((entry) => ({
    ...entry,
    url: entry.url.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"),
  }));
}

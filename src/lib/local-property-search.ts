import "server-only";
import { cache } from "react";
import { CATEGORIES } from "./constants";
import { prisma } from "./prisma";
import { getNeighborhoods } from "./queries";
import { filtersToQuery } from "./search";

export const getLocalPropertyDirectory = cache(async () => {
  const [hoods, inventory] = await Promise.all([
    getNeighborhoods(),
    prisma.property.groupBy({
      by: ["neighborhoodId", "type"],
      where: { published: true, isSample: false, status: "AVAILABLE" },
      _count: { _all: true },
    }),
  ]);

  return hoods.map((hood) => {
    const stock = inventory.filter((row) => row.neighborhoodId === hood.id);
    const searches = CATEGORIES.filter((category) =>
      stock.some((row) => category.types.includes(row.type)),
    ).map((category) => ({
      category: category.slug,
      label: category.slug === "land" ? "Land" : category.title,
      href: `/properties?${filtersToQuery({ category: category.slug, location: hood.slug })}`,
    }));
    return { slug: hood.slug, name: hood.name, tagline: hood.tagline, searches };
  });
});

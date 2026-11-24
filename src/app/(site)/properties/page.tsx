import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buildWhere, filtersToQuery, PAGE_SIZE, parseFilters, type SearchFilters as Filters } from "@/lib/search";
import { countSamples, searchProperties } from "@/lib/queries";
import { getCategory } from "@/lib/constants";
import { getLocalPropertyDirectory } from "@/lib/local-property-search";
import { absoluteUrl, JsonLd, pageMetadata } from "@/lib/seo";
import { prisma } from "@/lib/prisma";
import { PageHero } from "@/components/layout/PageHero";
import { SearchFilters } from "@/components/search/SearchFilters";
import { EmptyResults, ListingGrid, Pagination, SampleNotice } from "@/components/search/Listings";
import { AssistantInline } from "@/components/assistant/AssistantInline";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

type Area = Awaited<ReturnType<typeof getLocalPropertyDirectory>>[number];

const propertyLabels = {
  APARTMENT: "Apartments", PENTHOUSE: "Penthouses", HOUSE: "Houses",
  VILLA: "Villas", LAND: "Land", COMMERCIAL: "Commercial property",
};

function describeSearch(filters: Filters, area?: Area) {
  const category = filters.category ? getCategory(filters.category) : undefined;
  const label = category?.slug === "land" ? "Land" : category?.title ??
    (filters.types.length === 1 ? propertyLabels[filters.types[0]] : "Property");
  const place = area ? area.name : "Colombo";
  const title = `${label} for sale in ${place}`;
  const description = area
    ? `Explore ${label.toLowerCase()} listings in ${area.name}${area.tagline ? ` (${area.tagline})` : ""}. Compare property details, check availability and enquire about a viewing with Panthera Properties.`
    : label !== "Property"
      ? `Browse ${label.toLowerCase()} listings across Colombo 1–15 and the suburbs. Compare prices in LKR, narrow your search by neighbourhood and arrange a viewing.`
      : "Search apartments, houses, villas, land and commercial property for sale across Colombo 1–15 and the suburbs. Filter by neighbourhood, price in LKR and size.";
  return { title, description };
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const filters = parseFilters(await searchParams);
  const directory = await getLocalPropertyDirectory();
  const area = directory.find((entry) => entry.slug === filters.location);
  const { title, description } = describeSearch(filters, area);
  const query = filtersToQuery(filters);
  const path = query ? `/properties?${query}` : "/properties";
  const baseQuery = filtersToQuery({ ...filters, page: 1 });
  const localSearch = area?.searches.find((entry) => entry.href === `/properties?${baseQuery}`);
  let canonical = path;
  let index = !baseQuery || Boolean(localSearch);

  if (filters.page === 1 && area && baseQuery === filtersToQuery({ location: area.slug })) {
    canonical = `/neighborhoods/${area.slug}`;
    index = true;
  } else if (filters.page === 1 && filters.category && baseQuery === filtersToQuery({ category: filters.category })) {
    canonical = `/collections/${filters.category}`;
    index = true;
  }
  if (index && filters.page > 1) {
    const total = await prisma.property.count({ where: buildWhere(filters) });
    index = filters.page <= Math.ceil(total / PAGE_SIZE);
  }

  return {
    ...pageMetadata(filters.page > 1 ? `${title} · Page ${filters.page}` : title, description, canonical),
    robots: { index, follow: true },
  };
}

export default async function PropertiesPage({ searchParams }: Props) {
  const filters = parseFilters(await searchParams);
  // Prisma's skip uses a signed 32-bit integer.
  if ((filters.page - 1) * PAGE_SIZE > 2147483647) notFound();
  const [{ items, pages, total }, directory, samples] = await Promise.all([
    searchProperties(filters), getLocalPropertyDirectory(), countSamples(),
  ]);
  if (filters.page > pages) notFound();
  const area = directory.find((entry) => entry.slug === filters.location);
  const { title, description } = describeSearch(filters, area);
  const query = filtersToQuery(filters);
  const realListings = items.filter((item) => !item.isSample);
  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "CollectionPage",
        url: absoluteUrl(query ? `/properties?${query}` : "/properties"),
        name: title, description, publisher: { "@id": absoluteUrl("/#organization") },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: realListings.map((item, index) => ({
            "@type": "ListItem", position: index + 1, name: item.title,
            url: absoluteUrl(`/properties/${item.slug}`),
          })),
        },
      }} />
      <PageHero eyebrow="Property search" title={title} intro={description}>
        <div className="mt-10 max-w-3xl">
          <AssistantInline />
        </div>
      </PageHero>
      <section className="container-x pb-32">
        <SearchFilters initial={filters} hoods={directory.map((h) => ({ slug: h.slug, name: h.name }))} total={total} />
        <p className="mt-6 text-right text-sm text-mist">Prices in Sri Lankan Rupees (LKR)</p>
        {samples > 0 ? <div className="mt-6"><SampleNotice /></div> : null}
        <div className="mt-12">{items.length ? <ListingGrid items={items} /> : <EmptyResults />}</div>
        <Pagination filters={filters} pages={pages} basePath="/properties" />
        {!query && (
          <nav aria-labelledby="browse-areas" className="mt-16 border-t border-line pt-8">
            <h2 id="browse-areas" className="display text-3xl">Browse property by neighbourhood</h2>
            <p className="mt-3 text-sm text-mist">Choose an area guide or go directly to a property type with an available listing.</p>
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {directory.map((hood) => (
                <li key={hood.slug}>
                  <Link href={`/neighborhoods/${hood.slug}`} className="link-underline">
                    {hood.name}{hood.tagline ? ` · ${hood.tagline}` : ""}
                  </Link>
                  <ul className="mt-2 flex flex-wrap gap-x-4 text-sm text-mist">
                    {hood.searches.map((search) => (
                      <li key={search.category}>
                        <Link href={search.href} className="link-underline">{search.label}<span className="sr-only"> for sale in {hood.name}</span></Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </section>
    </>
  );
}

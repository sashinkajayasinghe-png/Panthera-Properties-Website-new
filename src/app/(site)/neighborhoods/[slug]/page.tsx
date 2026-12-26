import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { parseFilters } from "@/lib/search";
import { countSamples, getNeighborhoods, searchProperties } from "@/lib/queries";
import { PageHero } from "@/components/layout/PageHero";
import { EmptyResults, ListingGrid, Pagination, SampleNotice } from "@/components/search/Listings";
import { buyerNotes } from "../../../../../lib/neighborhood-guides";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

const getHood = (slug: string) => prisma.neighborhood.findUnique({ where: { slug } });

const neighborhoodMetadata: Partial<
  Record<string, { title: Metadata["title"]; description: string }>
> = {
  "colombo-01": {
    title: { absolute: "Property for Sale in Colombo 1 (Fort)" },
    description:
      "Explore Fort in Colombo 01, around the city’s historic commercial core and waterfront. Check local property availability with Panthera Properties.",
  },
  "colombo-02": {
    title: { absolute: "Houses & Apartments for Sale in Colombo 2 (Union Place)" },
    description:
      "Explore property in Colombo 02 around Slave Island and Union Place. Check current availability in this central Colombo neighbourhood.",
  },
  "colombo-03": {
    title: { absolute: "Houses & Apartments for Sale in Colombo 3 (Kollupitiya)" },
    description:
      "Explore Kollupitiya in Colombo 03, from the coastal stretch to its central streets. Check local property availability and enquire about your search.",
  },
  "colombo-04": {
    title: { absolute: "Houses & Apartments for Sale in Colombo 4 (Bambalapitiya)" },
    description:
      "Explore Bambalapitiya in Colombo 04, between the coast and Galle Road. See where to check for available property in the area.",
  },
  "colombo-05": {
    title: { absolute: "Houses & Apartments for Sale in Colombo 5 (Havelock Town)" },
    description:
      "Explore Havelock Town and Narahenpita in Colombo 05. Check current availability if you’re looking for a house or apartment in either area.",
  },
  "colombo-06": {
    title: { absolute: "Houses & Apartments for Sale in Colombo 6 (Wellawatte)" },
    description:
      "Looking for property in Wellawatte or Pamankada? Explore Colombo 06 and check local availability around its coastal and inland streets.",
  },
  "colombo-07": {
    title: { absolute: "Houses & Apartments for Sale in Colombo 7 (Cinnamon Gardens)" },
    description:
      "Explore Cinnamon Gardens in Colombo 07. Check current availability if you’re looking for a house or apartment in this leafy central district.",
  },
  "colombo-08": {
    title: { absolute: "Houses & Apartments for Sale in Colombo 8 (Borella)" },
    description:
      "Explore Borella in Colombo 08, around a major crossroads with access to central Colombo. Check property availability in the neighbourhood.",
  },
  "colombo-09": {
    title: { absolute: "Houses & Apartments for Sale in Colombo 9 (Dematagoda)" },
    description:
      "Get to know Dematagoda in Colombo 09. Check local property availability if you’re considering this part of eastern Colombo.",
  },
  "colombo-10": {
    title: { absolute: "Property for Sale in Colombo 10 (Maradana)" },
    description:
      "Explore property in Maradana, Colombo 10, near its railway hub and established commercial streets. Check what’s currently available in the area.",
  },
  "colombo-11": {
    title: { absolute: "Commercial Property for Sale in Colombo 11 (Pettah)" },
    description:
      "Explore Pettah in Colombo 11 and check property availability around its market streets, close to Fort and Colombo’s transport connections.",
  },
  "colombo-12": {
    title: { absolute: "Property for Sale in Colombo 12 (Hulftsdorp)" },
    description:
      "Get to know Hulftsdorp in Colombo 12, around Colombo’s historic court district. Check property availability in the surrounding streets.",
  },
  "colombo-13": {
    title: { absolute: "Houses & Apartments for Sale in Colombo 13 (Kotahena)" },
    description:
      "Explore Kotahena in Colombo 13 and check local property availability in this established neighbourhood north of the city centre.",
  },
  "colombo-14": {
    title: { absolute: "Houses & Apartments for Sale in Colombo 14 (Grandpass)" },
    description:
      "Explore Grandpass in Colombo 14. Check current property availability if you’re looking around the northern approaches to central Colombo.",
  },
  "colombo-15": {
    title: { absolute: "Houses & Apartments for Sale in Colombo 15 (Mattakkuliya)" },
    description:
      "Explore Mattakkuliya and Modara in Colombo 15. Check local property availability from the northern coastline to the residential streets inland.",
  },
  rajagiriya: {
    title: { absolute: "Houses & Apartments for Sale in Rajagiriya" },
    description:
      "Explore property in Rajagiriya, between central Colombo and Sri Jayawardenepura Kotte. Check current availability in the suburb.",
  },
  battaramulla: {
    title: { absolute: "Houses & Apartments for Sale in Battaramulla" },
    description:
      "Considering a family home in Battaramulla? Read what to check on a viewing, from the school run and Parliament Road access to usable garden space.",
  },
  nawala: {
    title: { absolute: "Houses & Apartments for Sale in Nawala" },
    description:
      "Explore Nawala’s leafy residential roads and canal-side setting. See current property availability or enquire about buying in the suburb.",
  },
  dehiwala: {
    title: { absolute: "Houses & Apartments for Sale in Dehiwala" },
    description:
      "Explore Dehiwala between Colombo 06 and Mount Lavinia. Check current availability if you’re looking for a house or apartment in the suburb.",
  },
  "mount-lavinia": {
    title: { absolute: "Houses & Apartments for Sale in Mount Lavinia" },
    description:
      "Explore Mount Lavinia’s coastal neighbourhood and residential streets. Check availability if you’re looking for a house or apartment near the coast.",
  },
  nugegoda: {
    title: { absolute: "Houses & Apartments for Sale in Nugegoda" },
    description:
      "Explore Nugegoda around its town centre and quieter residential streets. Check local property availability or discuss your search with Panthera Properties.",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const h = await getHood((await params).slug);
  if (!h) return {};

  const metadata = neighborhoodMetadata[h.slug];

  return {
    title:
      metadata?.title ??
      `Properties for sale in ${h.name}${h.tagline ? ` (${h.tagline})` : ""}`,
    description:
      metadata?.description ??
      `${h.description ?? ""} Browse apartments, houses, villas and land for sale in ${h.name} with Panthera Properties.`.trim(),
    alternates: { canonical: `/neighborhoods/${h.slug}` },
  };
}
export default async function NeighborhoodPage({ params, searchParams }: Props) {
  const h = await getHood((await params).slug);
  if (!h) notFound();
  const filters = parseFilters({ ...(await searchParams), location: h.slug });
  const [{ items, total, pages }, samples, all] = await Promise.all([searchProperties(filters), countSamples(), getNeighborhoods()]);
  const idx = all.findIndex((x) => x.id === h.id);
  const next = all[(idx + 1) % all.length];

  return (
    <>
      <PageHero eyebrow={h.tagline ?? undefined} title={h.name} intro={h.description ?? undefined} image={h.imageUrl} imageNote="Illustrative imagery" compact />
      {buyerNotes[h.slug] ? (
        <section className="container-x pt-12" aria-labelledby="buyer-notes">
          <h2 id="buyer-notes" className="display text-3xl">What to check when buying in {h.name}</h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-mist">{buyerNotes[h.slug]}</p>
        </section>
      ) : null}
      <section className="container-x py-16 pb-24">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
          <p className="text-sm text-mist">{total} {total === 1 ? "property" : "properties"} in {h.name}</p>
          <Link href={`/properties?location=${h.slug}`} className="link-underline text-xs uppercase tracking-[0.22em]">Refine with filters →</Link>
        </div>
        {samples > 0 ? <div className="mb-10"><SampleNotice /></div> : null}
        {items.length ? <ListingGrid items={items} /> : <EmptyResults message={`Nothing listed in ${h.name} right now.`} />}
        <Pagination filters={filters} pages={pages} basePath={`/neighborhoods/${h.slug}`} />
      </section>
      {next ? (
        <Link href={`/neighborhoods/${next.slug}`} className="group block border-t border-line">
          <div className="container-x flex items-end justify-between gap-6 py-16 md:py-24">
            <div>
              <p className="eyebrow mb-4">Next neighbourhood</p>
              <p className="display text-[clamp(2.6rem,7vw,7rem)] transition-colors group-hover:text-gold">{next.name}</p>
            </div>
            <span className="text-4xl transition-transform duration-700 group-hover:translate-x-3">→</span>
          </div>
        </Link>
      ) : null}
    </>
  );
}

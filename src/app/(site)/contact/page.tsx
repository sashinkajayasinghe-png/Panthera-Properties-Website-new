import Link from "next/link";
import { absoluteUrl, JsonLd, pageMetadata } from "@/lib/seo";
import { BRAND } from "@/lib/constants";
import { getHomepageContent } from "@/lib/content";
import { getNeighborhoods } from "@/lib/queries";
import { whatsappLink } from "@/lib/whatsapp";
import { PageHero } from "@/components/layout/PageHero";
import { LeadForm } from "@/components/forms/LeadForm";

export const metadata = pageMetadata(
  "Contact Our Colombo Real Estate Agents",
  "Call or WhatsApp Panthera Properties to arrange a viewing, discuss buying a property or list a home, plot of land or commercial space in Colombo and its suburbs.",
  "/contact",
);

type Props = { searchParams: Promise<{ type?: string }> };

export default async function ContactPage({ searchParams }: Props) {
  const { type } = await searchParams;
  const [content, hoods] = await Promise.all([getHomepageContent(), getNeighborhoods()]);
  const initial = type === "viewing" ? "VIEWING_REQUEST" : type === "sell" ? "SELL_PROPERTY" : "CONSULTATION";
  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "ContactPage",
        "@id": absoluteUrl("/contact#page"), url: absoluteUrl("/contact"), name: "Contact Panthera Properties",
        mainEntity: { "@id": absoluteUrl("/#organization") },
      }} />
      <PageHero eyebrow="Contact Panthera Properties · Colombo" title={content.consultationHeadline} intro={content.consultationBody} image={content.consultationImage} compact />
      <section className="container-x grid gap-16 py-20 pb-32 lg:grid-cols-12 md:py-28">
        <div className="lg:col-span-4">
          <p className="eyebrow mb-6 text-gold">Speak with us</p>
          <a href={`tel:${BRAND.phoneE164}`} className="link-underline whitespace-nowrap font-sans text-[1.7rem] font-light tracking-[0.06em] tabular-nums lining-nums md:text-3xl">{BRAND.phoneDisplay}</a>
          <div className="mt-8 flex flex-col items-start gap-3">
            <a href={whatsappLink("Hello Panthera Properties, I'd like to arrange a private consultation.")} target="_blank" rel="noopener noreferrer" className="btn btn-gold">
              Message on WhatsApp
            </a>
            {content.email ? <a href={`mailto:${content.email}`} className="link-underline mt-4 text-sm text-mist hover:text-ivory">{content.email}</a> : null}
          </div>
          <p className="mt-10 text-sm leading-relaxed text-mist">
            {content.address || "Colombo, Sri Lanka"}
            <br />
            Viewings by appointment.
          </p>
          <p className="mt-10 border-t border-line pt-6 text-xs leading-relaxed text-mist">
            Viewing requests are confirmed personally by our team. A request is not a confirmed appointment until we contact you.
          </p>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <p className="eyebrow mb-3 text-gold">Request a consultation</p>
          <p className="mb-8 text-sm leading-relaxed text-mist">
            For a viewing, share the listing that interests you. If you’re buying or selling in Colombo 1–15 or the suburbs, tell us the property type, neighbourhood and budget or asking price.{" "}
            <Link href="/properties" className="link-underline">Browse Colombo property listings</Link>.
          </p>
          <LeadForm type={initial} allowTypeChoice source="contact-page" hoods={hoods.map((h) => ({ slug: h.slug, name: h.name }))} />
        </div>
      </section>
    </>
  );
}

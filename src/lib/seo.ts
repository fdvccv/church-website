import type { Metadata } from "next";
import { getServices, getSite } from "./content";
import { formatAddress } from "./utils";

/** Builds per-page metadata: unique title, description, canonical URL, Open Graph and Twitter cards. */
export function pageMetadata({
  title,
  description,
  path,
  image,
  type = "website",
  noindex = false,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article" | "video.other";
  noindex?: boolean;
}): Metadata {
  const site = getSite();
  const url = new URL(path, site.url).toString();
  const ogImage = image ?? "/opengraph-image";
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${title} | ${site.name}`,
      description,
      url,
      siteName: site.name,
      type: type === "video.other" ? "video.other" : type,
      locale: "es_US",
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title: `${title} | ${site.name}`, description, images: [ogImage] },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

/** schema.org Church (a LocalBusiness/Organization subtype) for the whole site. */
export function churchJsonLd() {
  const site = getSite();
  const services = getServices();
  return {
    "@context": "https://schema.org",
    "@type": "Church",
    "@id": `${site.url}/#church`,
    name: site.name,
    description: site.description,
    url: site.url,
    logo: `${site.url}/brand/logo-512.png`,
    image: `${site.url}/images/sanctuary.jpg`,
    telephone: site.phone,
    email: site.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address.street,
      addressLocality: site.address.city,
      addressRegion: site.address.region,
      postalCode: site.address.postalCode,
      addressCountry: site.address.country,
    },
    ...(site.geo ? { geo: { "@type": "GeoCoordinates", latitude: site.geo.lat, longitude: site.geo.lng } } : {}),
    sameAs: site.social.map((s) => s.url),
    openingHoursSpecification: services.map((s) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${s.day}`,
      opens: s.time,
      closes: s.endTime,
      description: `${s.name} (${formatAddress(site.address)}, ${s.location})`,
    })),
  };
}

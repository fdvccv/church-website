export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function mapsDirectionsUrl(query: string): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`;
}
export function mapsEmbedUrl(query: string): string {
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
}

export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function absoluteUrl(base: string, path = "/"): string {
  return new URL(path, base).toString();
}

export function isExternal(href: string): boolean {
  return /^https?:\/\//.test(href);
}

export function formatAddress(a: { street: string; city: string; region: string; postalCode: string }): string {
  return `${a.street}, ${a.city}, ${a.region} ${a.postalCode}`;
}

export function pluralize(n: number, word: string, plural = `${word}s`): string {
  return `${n} ${n === 1 ? word : plural}`;
}

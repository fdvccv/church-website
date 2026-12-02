import { getSite } from "@/lib/content";
import { formatAddress, mapsDirectionsUrl, mapsEmbedUrl } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";

export function MapEmbed() {
  const site = getSite();
  return (
    <div className="overflow-hidden rounded-md border border-line bg-white">
      <iframe
        src={mapsEmbedUrl(site.mapsQuery)}
        title={`Mapa de ${site.name} en ${formatAddress(site.address)}`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="block aspect-[16/10] w-full border-0"
      />
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <p className="flex items-start gap-2 text-ink"><Icon name="pin" size={18} className="mt-1 shrink-0 text-accent-ink" />{formatAddress(site.address)}</p>
        <a href={mapsDirectionsUrl(site.mapsQuery)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-accent-ink hover:text-ink">
          Cómo llegar <Icon name="arrow-up-right" size={16} /><span className="sr-only"> (abre Google Maps en una pestaña nueva)</span>
        </a>
      </div>
    </div>
  );
}

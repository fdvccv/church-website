import type { MetadataRoute } from "next";
import { getAllEvents, getAllSeries, getMinistries, getServingOpportunities, getSite, getTeachings } from "@/lib/content";

export const revalidate = 3600;

const staticPaths = [
  "/", "/soy-nuevo", "/nosotros", "/nosotros/creencias", "/nosotros/liderazgo", "/nosotros/equipo", "/nosotros/informacion", "/contacto", "/oracion",
  "/ministerios", "/medios", "/medios/ultima-ensenanza", "/medios/ensenanzas", "/medios/en-vivo", "/medios/alabanza", "/medios/recursos",
  "/eventos", "/eventos/recurrentes", "/eventos/calendario", "/comunidad", "/comunidad/apoyo", "/comunidad/recursos",
  "/servir", "/servir/solicitud", "/misiones", "/misiones/alcance-local", "/misiones/compasion", "/misiones/internacional",
  "/ofrendar", "/privacidad", "/terminos", "/accesibilidad",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSite().url;
  const [ministries, teachings, series, events, serving] = await Promise.all([getMinistries(), getTeachings(), getAllSeries(), getAllEvents(), getServingOpportunities()]);
  const u = (p: string) => new URL(p, base).toString();
  return [
    ...staticPaths.map((p) => ({ url: u(p), changeFrequency: "weekly" as const, priority: p === "/" ? 1 : 0.7 })),
    ...ministries.map((m) => ({ url: u(`/ministerios/${m.slug}`), priority: 0.7 })),
    ...teachings.map((t) => ({ url: u(`/medios/ensenanzas/${t.slug}`), lastModified: t.date, priority: 0.6 })),
    ...series.map((s) => ({ url: u(`/medios/series/${s.slug}`), priority: 0.5 })),
    ...events.map((e) => ({ url: u(`/eventos/${e.slug}`), priority: 0.6 })),
    ...serving.map((s) => ({ url: u(`/servir/${s.slug}`), priority: 0.5 })),
  ];
}

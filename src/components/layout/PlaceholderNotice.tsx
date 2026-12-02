import { getSite } from "@/lib/content";

/**
 * Shown site-wide while content/settings/site.json has isPlaceholder: true,
 * so nobody mistakes demo content for real church information.
 */
export function PlaceholderNotice() {
  if (!getSite().isPlaceholder) return null;
  return (
    <div className="bg-accent-soft text-accent-ink">
      <p className="container-page py-2 text-center text-[0.82rem] font-medium">
        Sitio de demostración: nombres, direcciones, horarios y datos de contacto son de ejemplo y se reemplazarán con la información real de la iglesia.
      </p>
    </div>
  );
}

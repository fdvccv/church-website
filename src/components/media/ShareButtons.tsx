"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { buttonClasses } from "@/components/ui/Button";

/** Native share sheet where supported; otherwise copy-link plus email and Facebook share links. */
export function ShareButtons({ title, url }: { title: string; url: string }) {
  const [status, setStatus] = useState("");

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        /* user cancelled */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setStatus("Enlace copiado al portapapeles");
    } catch {
      setStatus("No se pudo copiar automáticamente. Copia la dirección desde la barra del navegador.");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={share} className={buttonClasses("secondary", "sm")}>
        <Icon name="share" size={16} /> Compartir
      </button>
      <a className={buttonClasses("secondary", "sm")} href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`}>
        <Icon name="mail" size={16} /> Correo
      </a>
      <a className={buttonClasses("secondary", "sm")} target="_blank" rel="noopener noreferrer" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}>
        <Icon name="facebook" size={16} /> Facebook<span className="sr-only"> (se abre en una pestaña nueva)</span>
      </a>
      <p role="status" aria-live="polite" className="w-full text-sm text-success empty:hidden">{status}</p>
    </div>
  );
}

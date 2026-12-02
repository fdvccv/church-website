"use client";

import Image from "next/image";
import { useState } from "react";
import { Icon } from "@/components/ui/Icon";

/**
 * Privacy-friendly YouTube player. Shows a poster until the visitor presses
 * play; only then is the youtube-nocookie iframe loaded. This keeps pages fast
 * and avoids third-party cookies for people who never press play.
 * With no video ID it renders a clearly-labelled placeholder (never a fake player).
 */
export function VideoPlayer({ youtubeId, title, poster }: { youtubeId?: string; title: string; poster: string }) {
  const [active, setActive] = useState(false);

  if (!youtubeId) {
    return (
      <div className="relative aspect-video overflow-hidden rounded-md bg-ink text-paper">
        <Image src={poster} alt="" fill sizes="(min-width:1024px) 66vw, 100vw" className="object-cover opacity-30" />
        <div className="absolute inset-0 grid place-items-center p-6 text-center">
          <div>
            <Icon name="info" size={28} className="mx-auto mb-3 text-accent" />
            <p className="font-display text-xl">Video aún no conectado</p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-paper/75">Agrega el ID del video de YouTube de esta enseñanza en el administrador de contenido para habilitar la reproducción.</p>
          </div>
        </div>
      </div>
    );
  }

  if (active) {
    return (
      <div className="relative aspect-video overflow-hidden rounded-md bg-ink">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      </div>
    );
  }

  return (
    <button type="button" onClick={() => setActive(true)} className="group relative block aspect-video w-full overflow-hidden rounded-md bg-ink text-left">
      <Image src={`https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg`} alt="" fill sizes="(min-width:1024px) 66vw, 100vw" className="object-cover opacity-85 transition-opacity group-hover:opacity-70" unoptimized />
      <span className="absolute inset-0 grid place-items-center">
        <span className="grid h-20 w-20 place-items-center rounded-full bg-paper text-ink shadow-lg transition-transform duration-300 group-hover:scale-110">
          <Icon name="play" size={28} className="translate-x-0.5" />
        </span>
      </span>
      <span className="sr-only">Reproducir video: {title}</span>
    </button>
  );
}

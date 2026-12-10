"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";

export type GalleryPhoto = { src: string; alt: string };

/**
 * Photo grid with an accessible lightbox built on the native <dialog>
 * (focus trap and Escape for free). Arrow keys move between photos.
 */
export function PhotoGallery({ photos, title }: { photos: GalleryPhoto[]; title: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);

  const open = (i: number) => {
    setIndex(i);
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();
  const step = useCallback((d: number) => setIndex((i) => (i === null ? i : (i + d + photos.length) % photos.length)), [photos.length]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    const onClose = () => setIndex(null);
    dlg.addEventListener("keydown", onKey);
    dlg.addEventListener("close", onClose);
    return () => {
      dlg.removeEventListener("keydown", onKey);
      dlg.removeEventListener("close", onClose);
    };
  }, [step]);

  if (!photos.length) return null;
  const current = index === null ? null : photos[index];
  // Feature the first photo only when the rest fill complete rows of four; otherwise use an even grid.
  const feature = photos.length >= 5 && (photos.length - 1) % 4 === 0;
  const cols = feature ? "md:grid-cols-3 lg:grid-cols-4" : photos.length % 3 === 0 ? "md:grid-cols-3" : "md:grid-cols-3 lg:grid-cols-4";

  return (
    <>
      <ul className={`grid grid-cols-2 gap-3 ${cols}`}>
        {photos.map((p, i) => (
          <li key={p.src} className={feature && i === 0 ? "col-span-2 row-span-2" : ""}>
            <button type="button" onClick={() => open(i)} className="group relative block aspect-[4/3] h-full w-full overflow-hidden rounded-md bg-sand-deep">
              <Image src={p.src} alt="" fill sizes={feature && i === 0 ? "(min-width:1024px) 50vw, 100vw" : "(min-width:1024px) 25vw, 50vw"} className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
              <span className="sr-only">{`Ampliar foto ${i + 1} de ${photos.length}: ${p.alt}`}</span>
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialogRef}
        aria-label={`${title}: foto ${index === null ? "" : index + 1} de ${photos.length}`}
        className="m-auto max-h-none max-w-none bg-transparent p-0 backdrop:bg-ink/90"
        onClick={(e) => { if (e.target === dialogRef.current) close(); }}
      >
        {current ? (
          <figure className="flex max-h-[92dvh] w-[min(94vw,1200px)] flex-col items-center">
            <div className="relative h-[78dvh] w-full">
              <Image src={current.src} alt={current.alt} fill sizes="94vw" className="object-contain" />
            </div>
            <figcaption className="mt-3 flex w-full items-center justify-between gap-3 text-paper">
              <span className="text-sm text-paper/85">{current.alt} · {index! + 1}/{photos.length}</span>
              <span className="flex gap-2">
                <button type="button" onClick={() => step(-1)} className="grid h-11 w-11 place-items-center rounded-sm bg-paper/10 hover:bg-paper/20"><Icon name="chevron-left" /><span className="sr-only">Foto anterior</span></button>
                <button type="button" onClick={() => step(1)} className="grid h-11 w-11 place-items-center rounded-sm bg-paper/10 hover:bg-paper/20"><Icon name="chevron-right" /><span className="sr-only">Foto siguiente</span></button>
                <button type="button" onClick={close} className="grid h-11 w-11 place-items-center rounded-sm bg-paper/10 hover:bg-paper/20"><Icon name="x" /><span className="sr-only">Cerrar</span></button>
              </span>
            </figcaption>
          </figure>
        ) : null}
      </dialog>
    </>
  );
}

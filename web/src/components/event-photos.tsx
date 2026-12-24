"use client";

import Image from "next/image";
import { useRef, useState } from "react";

const BUTTON =
  "min-h-11 min-w-11 px-4 font-[family-name:var(--font-ui)] text-[11px] font-semibold uppercase tracking-[2px] text-bone transition-colors hover:text-gold-soft";

/** An even grid of photographs; each opens large, uncropped, with next and previous. */
export function EventPhotos({ images, title }: { images: string[]; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<number | null>(null);

  const show = (index: number) => {
    setOpen(index);
    dialog.current?.showModal();
  };
  const step = (by: number) =>
    setOpen((now) => (now === null ? now : (now + by + images.length) % images.length));

  return (
    <>
      <ul className="grid grid-cols-4 gap-4 max-lg:grid-cols-3 max-md:grid-cols-2 max-md:gap-3">
        {images.map((src, index) => (
          <li key={src}>
            <button
              type="button"
              onClick={() => show(index)}
              aria-label={`Open photo ${index + 1} of ${images.length}`}
              className="group relative block aspect-[4/3] w-full cursor-pointer overflow-hidden bg-stone"
            >
              <Image
                src={src}
                alt=""
                fill
                sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 300px"
                className="object-cover object-[50%_25%] transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-label={`Photographs: ${title}`}
        data-lenis-prevent
        onClose={() => setOpen(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-ink p-0 text-bone"
      >
        {open !== null ? (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between px-3 py-2">
              <p
                aria-live="polite"
                className="px-4 font-[family-name:var(--font-ui)] text-[11px] tracking-[2px]"
              >
                {open + 1} / {images.length}
              </p>
              <button type="button" className={BUTTON} onClick={() => dialog.current?.close()}>
                Close
              </button>
            </div>
            <div className="relative min-h-0 flex-1">
              <Image
                key={images[open]}
                src={images[open]}
                alt={`Photo ${open + 1} of ${images.length}: ${title}`}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>
            <div className="flex items-center justify-between px-3 py-2">
              <button type="button" className={BUTTON} onClick={() => step(-1)}>
                ← Previous
              </button>
              <button type="button" className={BUTTON} onClick={() => step(1)}>
                Next →
              </button>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}

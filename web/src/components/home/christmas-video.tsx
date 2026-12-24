"use client";

import Image from "next/image";
import { useState } from "react";

/** A still with a play button; YouTube is only contacted once it is pressed. */
export function ChristmasVideo({
  id,
  title,
  still,
  duration,
}: {
  id: string;
  title: string;
  still: string;
  duration: string;
}) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="group relative aspect-video w-full overflow-hidden bg-black ring-1 ring-gold/40">
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Play video: ${title}`}
          className="absolute inset-0 h-full w-full cursor-pointer"
        >
          <Image
            src={still}
            alt=""
            fill
            sizes="(max-width: 1024px) 100vw, 600px"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.02] motion-reduce:transition-none"
          />
          <span
            aria-hidden
            className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center border border-gold/70 bg-ink/55 text-gold-soft backdrop-blur-sm transition-colors group-hover:bg-ink/80 max-md:h-12 max-md:w-12"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="ml-1 h-6 w-6">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
          <span className="absolute bottom-3 right-3 bg-ink/80 px-2 py-0.5 font-[family-name:var(--font-ui)] text-[10px] font-semibold tracking-[1.5px] text-bone">
            {duration}
          </span>
        </button>
      )}
    </div>
  );
}

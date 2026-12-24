import Image from "next/image";
import Link from "next/link";
import type { RecentEvent } from "@/lib/recent-events";

export function formatEventDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Lagos",
  }).format(new Date(iso));
}

/** A row of matching cards: same picture shape, same height, one link each. */
export function EventGrid({ events }: { events: RecentEvent[] }) {
  return (
    <ul className="grid grid-cols-3 gap-8 max-lg:gap-6 max-md:grid-cols-1">
      {events.map((event) => (
        <li key={event.id}>
          <Link
            href={event.href}
            className="group flex h-full flex-col border border-[color:var(--rule)] bg-bone transition-colors hover:border-gold"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-stone">
              <Image
                src={event.images[0]}
                alt=""
                fill
                sizes="(max-width: 768px) 100vw, 400px"
                className="object-cover object-[50%_25%] transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </div>
            <div className="flex flex-1 flex-col p-8 max-lg:p-6">
              <p className="font-[family-name:var(--font-ui)] text-[10px] font-semibold uppercase tracking-[2px] text-gold-text">
                <time dateTime={event.date}>{formatEventDate(event.date)}</time>
              </p>
              <h3 className="mt-3 line-clamp-4 font-[family-name:var(--font-display)] text-[25px] font-medium leading-[1.2] text-ink transition-colors group-hover:text-gold-text max-lg:text-[22px]">
                {event.title}
              </h3>
              {event.excerpt ? (
                <p className="mt-3 line-clamp-3 text-[16px] leading-[1.6] text-ink-soft">
                  {event.excerpt}
                </p>
              ) : null}
              <div className="mt-auto pt-7">
                <span className="inline-flex border-b border-gold pb-1.5 font-[family-name:var(--font-ui)] text-[10px] font-semibold uppercase tracking-[2px] text-ink">
                  Read more →
                </span>
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

import Image from "next/image";
import { SectionLabel } from "@/components/editorial";
import { getRecentEvents, type RecentEvent } from "@/lib/recent-events";

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Lagos",
  }).format(new Date(iso));
}

function EventText({ event, lead = false }: { event: RecentEvent; lead?: boolean }) {
  return (
    <>
      <p className="mt-6 font-[family-name:var(--font-ui)] text-[10px] font-semibold uppercase tracking-[2px] text-gold-text">
        <time dateTime={event.date}>{formatDate(event.date)}</time>
      </p>
      <h3
        className={`mt-2 font-[family-name:var(--font-display)] font-medium leading-[1.2] text-ink ${
          lead ? "text-[32px] max-md:text-[26px]" : "text-[23px]"
        }`}
      >
        <a
          href={event.url}
          target="_blank"
          rel="noopener noreferrer"
          className="transition-colors hover:text-gold-text"
        >
          {event.title}
        </a>
      </h3>
      {lead && event.excerpt ? (
        <p className="mt-3 text-[16px] leading-[1.6] text-ink-soft">{event.excerpt}</p>
      ) : null}
    </>
  );
}

/** The latest few events from the Archbishop's Facebook page: one with up to
 *  three pictures, two more with one each. */
export async function RecentEvents() {
  const [lead, ...others] = await getRecentEvents();
  if (!lead) return null;
  const [main, ...small] = lead.images;

  return (
    <section
      id="recent-events"
      aria-labelledby="recent-events-title"
      className="bg-bone px-14 py-[140px] max-lg:px-8 max-md:px-6 max-md:py-24"
    >
      <div className="mx-auto max-w-[1240px]">
        <SectionLabel>Among His People</SectionLabel>
        <h2
          id="recent-events-title"
          className="mt-6 font-[family-name:var(--font-display)] text-[clamp(40px,4.5vw,72px)] font-medium leading-[1.05] tracking-[-0.015em]"
        >
          Recent <em className="italic text-gold">Events</em>
        </h2>

        <div
          className={`mt-14 grid gap-14 ${others.length ? "grid-cols-[1.7fr_1fr] max-lg:grid-cols-1" : ""}`}
        >
          <article>
            <div className={small.length ? "grid grid-cols-3 gap-3" : ""}>
              <div
                className={`relative aspect-[3/2] overflow-hidden bg-stone ${
                  small.length === 2 ? "col-span-2 row-span-2 aspect-auto" : small.length === 1 ? "col-span-2" : ""
                }`}
              >
                <Image
                  src={main}
                  alt={lead.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 760px"
                  className="object-cover object-[50%_25%]"
                />
              </div>
              {small.map((src) => (
                <div
                  key={src}
                  className={`relative overflow-hidden bg-stone ${small.length === 2 ? "aspect-square" : ""}`}
                >
                  <Image
                    src={src}
                    alt=""
                    fill
                    sizes="(max-width: 1024px) 33vw, 250px"
                    className="object-cover object-[50%_25%]"
                  />
                </div>
              ))}
            </div>
            <EventText event={lead} lead />
          </article>

          {others.length ? (
            <div className="flex flex-col gap-12 max-lg:grid max-lg:grid-cols-2 max-lg:gap-8 max-md:grid-cols-1">
              {others.map((event) => (
                <article key={event.id}>
                  <div className="relative aspect-[3/2] overflow-hidden bg-stone">
                    <Image
                      src={event.images[0]}
                      alt=""
                      fill
                      sizes="(max-width: 768px) 100vw, 430px"
                      className="object-cover object-[50%_25%]"
                    />
                  </div>
                  <EventText event={event} />
                </article>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

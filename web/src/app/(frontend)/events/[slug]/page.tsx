import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EventGrid, formatEventDate } from "@/components/event-card";
import { EventPhotos } from "@/components/event-photos";
import { PageSection, PageShell } from "@/components/shell/page-shell";
import { eventNumber, getEvent, getRecentEvents } from "@/lib/recent-events";

type Props = { params: Promise<{ slug: string }> };

async function load(params: Props["params"]) {
  const number = eventNumber((await params).slug);
  const event = number ? await getEvent(number) : null;
  if (!event) notFound();
  return event;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const event = await load(params);
  const description = event.excerpt || event.title;
  return {
    title: event.title,
    description,
    alternates: { canonical: event.href },
    openGraph: {
      title: event.title,
      description,
      type: "article",
      url: event.href,
      publishedTime: event.date,
      images: [event.images[0]],
    },
  };
}

export default async function EventPage({ params }: Props) {
  const event = await load(params);
  const others = (await getRecentEvents()).filter((e) => e.id !== event.id).slice(0, 3);
  const [featured, ...photos] = event.images;

  return (
    <PageShell
      eyebrow={<time dateTime={event.date}>{formatEventDate(event.date)}</time>}
      title={
        <span className="block max-w-[1000px] text-[clamp(34px,4.2vw,62px)] leading-[1.12]">
          {event.title}
        </span>
      }
    >
      <PageSection>
        <article>
          <div className="relative aspect-[16/9] overflow-hidden bg-stone max-md:aspect-[4/3]">
            <Image
              src={featured}
              alt={event.title}
              fill
              priority
              sizes="(max-width: 1240px) 100vw, 1240px"
              className="object-cover object-[50%_25%]"
            />
          </div>

          {event.lead ? (
            <p className="mx-auto mt-16 max-w-[720px] border-b border-[color:var(--rule)] pb-12 font-[family-name:var(--font-display)] text-[29px] font-medium leading-[1.4] text-ink max-md:mt-10 max-md:pb-9 max-md:text-[24px]">
              {event.lead}
            </p>
          ) : null}

          {event.paragraphs.length ? (
            <div className="mx-auto mt-12 max-w-[720px] space-y-7 font-[family-name:var(--font-body)] text-[20px] leading-[1.8] text-ink max-md:mt-10 max-md:text-[18px]">
              {event.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          ) : null}

          {photos.length ? (
            <section aria-labelledby="event-photos" className="mt-24 max-md:mt-16">
              <h2
                id="event-photos"
                className="mb-8 font-[family-name:var(--font-display)] text-[36px] font-medium leading-[1.1] text-ink max-md:text-[30px]"
              >
                Photographs
              </h2>
              <EventPhotos images={photos} title={event.title} />
            </section>
          ) : null}

          <div className="mt-16 flex flex-wrap items-center justify-between gap-6 border-t border-[color:var(--rule)] pt-8 font-[family-name:var(--font-ui)] text-[11px] font-semibold uppercase tracking-[2px] text-ink">
            <Link href="/#recent-events" className="link-underline inline-flex">
              ← Recent events
            </Link>
            <a
              href={event.url}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline inline-flex text-ink-soft"
            >
              Original post on Facebook
            </a>
          </div>
        </article>
      </PageSection>

      {others.length ? (
        <PageSection className="border-t border-[color:var(--rule)] bg-bone-deep">
          <h2 className="mb-10 font-[family-name:var(--font-display)] text-[36px] font-medium leading-[1.1] text-ink max-md:text-[30px]">
            More events
          </h2>
          <EventGrid events={others} />
        </PageSection>
      ) : null}
    </PageShell>
  );
}

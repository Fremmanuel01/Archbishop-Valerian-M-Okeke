import Image from "next/image";
import Link from "next/link";
import { Roman, SectionLabel } from "@/components/editorial";
import { Stagger, StaggerItem } from "@/components/motion";
import { ChristmasVideo } from "@/components/home/christmas-video";
import {
  CHRISTMAS_2026,
  CHRISTMAS_2026_VIDEO,
  isChristmasSeason,
} from "@/data/christmas-2026";
import { getMessages, slugify } from "@/lib/cms";

/** Seasonal: a few elements of the Christmas message, just before the latest
 *  pastoral letter. It removes itself when the Christmas season ends. */
export async function ChristmasMessage() {
  if (!isChristmasSeason()) return null;

  const message =
    (await getMessages()).find((m) => m.occasion === CHRISTMAS_2026.occasion) ??
    CHRISTMAS_2026;
  const href = `/messages/${message.id}-${slugify(message.title)}`;

  return (
    <section
      id="christmas"
      aria-labelledby="christmas-title"
      className="relative overflow-hidden bg-ink px-14 py-[110px] text-bone max-lg:px-8 max-md:px-6 max-md:py-20"
    >
      <div className="relative mx-auto grid max-w-[1240px] grid-cols-[1fr_1.15fr] items-center gap-20 max-lg:grid-cols-1 max-lg:gap-12">
        <div className="relative border border-gold/40 p-[14px] max-lg:mx-auto max-lg:w-full max-lg:max-w-[520px]">
          <span
            aria-hidden
            className="absolute -left-px -top-px h-7 w-7 border-l-2 border-t-2 border-gold"
          />
          <span
            aria-hidden
            className="absolute -bottom-px -right-px h-7 w-7 border-b-2 border-r-2 border-gold"
          />
          <Image
            src={CHRISTMAS_2026.cover_photo_url}
            alt="The Nativity: Mary, Joseph and the shepherds around the newborn Jesus"
            width={1400}
            height={1781}
            sizes="(max-width: 1024px) 520px, 540px"
            className="h-auto w-full"
          />
        </div>

        <Stagger className="flex flex-col" amount={0.2}>
          <StaggerItem>
            <SectionLabel className="!text-gold-soft">
              <span>
                Christmas Message · <Roman year={2026} />
              </span>
            </SectionLabel>
          </StaggerItem>
          <StaggerItem>
            <h2
              id="christmas-title"
              className="mt-6 font-[family-name:var(--font-display)] text-[clamp(38px,4.2vw,64px)] font-medium leading-[1.05] tracking-[-0.015em]"
            >
              Celebrating God&rsquo;s{" "}
              <em className="italic text-gold-soft">Grace</em> at Christmas
            </h2>
          </StaggerItem>
          <StaggerItem>
            <blockquote className="my-8 border-l-2 border-gold pl-6 font-[family-name:var(--font-display)] text-[26px] italic leading-[1.4] text-bone/90 max-md:text-[22px]">
              &ldquo;Let us acknowledge God&rsquo;s grace in our lives and
              celebrate it with others.&rdquo;
            </blockquote>
          </StaggerItem>
          <StaggerItem>
            <ChristmasVideo {...CHRISTMAS_2026_VIDEO} />
          </StaggerItem>
          <StaggerItem>
            <Link
              href={href}
              className="mt-8 inline-flex border-b border-gold pb-1.5 font-[family-name:var(--font-ui)] text-[11px] font-semibold uppercase tracking-[2px] text-bone transition-colors hover:text-gold-soft"
            >
              Read the full message →
            </Link>
          </StaggerItem>
        </Stagger>
      </div>
    </section>
  );
}

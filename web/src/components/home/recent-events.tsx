import { EventGrid } from "@/components/event-card";
import { SectionLabel } from "@/components/editorial";
import { getRecentEvents } from "@/lib/recent-events";

/** The three latest events from the Archbishop's Facebook page, as matching cards. */
export async function RecentEvents() {
  const events = (await getRecentEvents()).slice(0, 3);
  if (events.length === 0) return null;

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
          className="mb-14 mt-6 font-[family-name:var(--font-display)] text-[clamp(40px,4.5vw,72px)] font-medium leading-[1.05] tracking-[-0.015em]"
        >
          Recent <em className="italic text-gold">Events</em>
        </h2>
        <EventGrid events={events} />
      </div>
    </section>
  );
}
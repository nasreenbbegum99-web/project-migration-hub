import { motion } from "motion/react";
import {
  ArrowDown,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  Heart,
  MapPin,
  MoonStar,
  Navigation as NavigationIcon,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import { wedding, type WeddingEvent } from "@/config/wedding";
import { Navigation } from "./Navigation";
import { Countdown } from "./Countdown";
import {
  CornerOrnaments,
  GeometricStar,
  OrnamentDivider,
  Reveal,
  SectionHeading,
} from "./Ornaments";

function EventIcon({ id }: { id: string }) {
  if (id === "nikah") return <MoonStar className="size-7" strokeWidth={1.2} aria-hidden="true" />;
  if (id === "lunch") return <UtensilsCrossed className="size-7" strokeWidth={1.2} aria-hidden="true" />;
  return <Sparkles className="size-7" strokeWidth={1.2} aria-hidden="true" />;
}

function EventCard({ event, index }: { event: WeddingEvent; index: number }) {
  const featured = event.id === "walima";
  return (
    <Reveal delay={index * 0.1} className="h-full">
      <article className={`event-card group relative flex h-full min-h-105 flex-col overflow-hidden rounded-sm border px-7 py-9 text-center transition duration-500 hover:-translate-y-2 sm:p-8 ${featured ? "border-gold/50 bg-primary text-ivory shadow-elegant" : event.id === "lunch" ? "border-gold/35 bg-secondary/65 text-foreground" : "border-gold/35 bg-card text-foreground"}`}>
        <div className={`pointer-events-none absolute inset-2 border ${featured ? "border-gold/25" : "border-gold/20"}`} />
        <GeometricStar className={`pointer-events-none absolute -top-12 -right-12 size-40 opacity-[0.07] transition duration-700 group-hover:rotate-45 ${featured ? "text-gold" : "text-primary"}`} />
        <div className={`relative mx-auto grid size-16 place-items-center rounded-full border ${featured ? "border-gold/45 bg-emerald-deep/50 text-gold-light" : "border-gold/45 bg-background/65 text-primary"}`}>
          <EventIcon id={event.id} />
        </div>
        <p className={`relative mt-6 text-[9px] font-semibold tracking-[0.26em] uppercase ${featured ? "text-gold" : "text-primary"}`}>{event.eyebrow}</p>
        <h3 className="relative mt-3 font-display text-4xl leading-tight font-medium tracking-tight text-balance">{event.name}</h3>
        <div className={`relative mx-auto mt-4 w-28 ${featured ? "text-gold" : "text-gold-dark"}`}><OrnamentDivider /></div>
        <div className="relative mt-5 space-y-2">
          <p className={`font-display text-xl ${featured ? "text-ivory" : "text-foreground"}`}>{event.date}</p>
          <p className={`flex items-center justify-center gap-2 text-sm ${featured ? "text-gold-light" : "text-primary"}`}><Clock3 className="size-4" aria-hidden="true" />{event.time}</p>
        </div>
        <div className={`relative mt-6 border-t pt-6 ${featured ? "border-gold/25" : "border-gold/25"}`}>
          <p className={`font-display text-xl italic ${featured ? "text-ivory" : "text-foreground"}`}>{event.venue}</p>
          <p className={`mt-2 text-xs leading-5 ${featured ? "text-ivory/60" : "text-muted-foreground"}`}>{event.address}</p>
        </div>
        <a
          href={event.mapUrl}
          target="_blank"
          rel="noreferrer"
          className={`relative mt-auto inline-flex items-center justify-center gap-2 pt-7 text-[9px] font-semibold tracking-[0.2em] uppercase focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold ${featured ? "text-gold-light hover:text-ivory" : "text-primary hover:text-gold-dark"}`}
          aria-label={`Get directions for ${event.name} (opens in a new tab)`}
        >
          Event directions <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
        </a>
      </article>
    </Reveal>
  );
}

export function Invitation() {
  return (
    <motion.div
      className="min-h-screen bg-background text-foreground"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.7 }}
    >
      <Navigation />
      <main>
        <section id="welcome" className="pattern-light relative overflow-hidden px-5 pt-32 pb-20 sm:px-8 sm:pt-40 sm:pb-28">
          <div className="pointer-events-none absolute top-32 left-1/2 h-150 w-150 -translate-x-1/2 rounded-full bg-gold/10 blur-3xl" />
          <Reveal className="invitation-arch relative mx-auto max-w-5xl border border-gold/45 bg-card/80 px-6 pt-16 pb-24 text-center shadow-elegant sm:px-14 sm:pt-20 sm:pb-28 lg:px-24">
            <CornerOrnaments corners="bottom" />
            <div className="relative">
              <GeometricStar className="mx-auto size-12 text-gold-dark" />
              <p className="mt-6 font-arabic text-3xl leading-[1.9] text-primary sm:text-4xl" dir="rtl" lang="ar">{wedding.messages.greetingArabic}</p>
              <p className="mx-auto mt-2 max-w-[16rem] text-[10px] leading-5 tracking-[0.16em] text-balance text-muted-foreground uppercase sm:max-w-none sm:text-[11px] sm:tracking-[0.18em]">{wedding.messages.greetingEnglish}</p>
              <h1 className="mt-9 font-display text-5xl leading-[1.1] font-medium tracking-[-0.03em] text-primary italic sm:mt-10 sm:text-7xl">Alhamdulillah</h1>
              <div className="mx-auto mt-6 w-52 text-gold-dark"><OrnamentDivider /></div>
              <p className="mx-auto mt-7 max-w-2xl font-display text-xl leading-8 text-pretty text-foreground/80 italic sm:text-2xl sm:leading-10">{wedding.messages.welcome}</p>
              <a href="#our-story" className="mt-10 inline-flex items-center gap-3 text-[10px] font-semibold tracking-[0.24em] text-primary uppercase transition hover:text-gold-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
                Discover our invitation <ArrowDown className="size-4" aria-hidden="true" />
              </a>
            </div>
          </Reveal>
        </section>

        <section id="our-story" className="relative overflow-hidden bg-secondary/55 px-5 py-24 sm:px-8 sm:py-32">
          <div className="floral-watermark pointer-events-none absolute -top-20 -left-24 size-96 rotate-12 text-primary/10"><GeometricStar className="size-full" /></div>
          <div className="floral-watermark pointer-events-none absolute -right-24 -bottom-20 size-96 -rotate-12 text-primary/10"><GeometricStar className="size-full" /></div>
          <div className="relative mx-auto max-w-6xl">
            <Reveal><SectionHeading eyebrow="Two souls, one beautiful journey" title="The Bride & Groom" description="With the love of our families and the blessings of Allah, we invite you to witness the beginning of our forever." /></Reveal>

            {wedding.photos.couple && (
              <Reveal className="mx-auto mt-14 max-w-4xl">
                <img src={wedding.photos.couple} alt={`${wedding.couple.groom} and ${wedding.couple.bride}`} loading="lazy" className="aspect-[16/9] w-full rounded-t-[10rem] border border-gold/40 object-cover shadow-elegant" />
              </Reveal>
            )}

            <div className="relative mt-14 grid items-center gap-10 sm:mt-16 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:items-start md:gap-12">
              <Reveal className="text-center md:text-right">
                <p className="text-[10px] font-semibold tracking-[0.28em] text-primary uppercase">The groom</p>
                <h3 className="mt-4 font-display text-5xl leading-[1.02] font-medium tracking-[-0.03em] text-balance text-foreground sm:text-6xl">{wedding.couple.groom}</h3>
                <div className="mx-auto mt-5 w-32 text-gold-dark md:mr-0"><OrnamentDivider /></div>
                <p className="mt-5 font-display text-lg italic text-muted-foreground">{wedding.host.relationship} of</p>
                <p className="mt-1 font-display text-2xl leading-tight text-balance text-primary">{wedding.host.name}</p>
              </Reveal>

              <Reveal className="relative mx-auto flex size-28 items-center justify-center md:size-36 md:self-center" delay={0.12}>
                <div className="absolute inset-0 rotate-45 border border-gold/50" />
                <div className="absolute inset-3 rotate-45 border border-gold/25" />
                <Heart className="relative size-8 fill-gold/20 text-gold-dark" strokeWidth={1} aria-hidden="true" />
              </Reveal>

              <Reveal className="text-center md:text-left" delay={0.2}>
                <p className="text-[10px] font-semibold tracking-[0.28em] text-primary uppercase">The bride</p>
                <h3 className="mt-4 font-display text-5xl leading-[1.02] font-medium tracking-[-0.03em] text-balance text-foreground sm:text-6xl">{wedding.couple.bride}</h3>
                <div className="mx-auto mt-5 w-32 text-gold-dark md:ml-0"><OrnamentDivider /></div>
                <p className="mt-5 font-display text-lg italic text-muted-foreground">{wedding.brideFamily.relationship} of</p>
                <p className="mt-1 font-display text-2xl leading-tight text-balance text-primary">{wedding.brideFamily.parent}</p>
                <p className="mt-2 text-xs tracking-wide text-muted-foreground">{wedding.brideFamily.locality}</p>
              </Reveal>
            </div>
          </div>
        </section>

        <section id="date" className="pattern-dark relative overflow-hidden bg-emerald-deep px-5 py-24 text-ivory sm:px-8 sm:py-32">
          <div className="pointer-events-none absolute top-1/2 left-1/2 h-125 w-125 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/10 blur-3xl" />
          <div className="relative mx-auto max-w-6xl">
            <Reveal><SectionHeading dark eyebrow="Save the date" title="A day written in our destiny" description="In shaa Allah, our Nikah will take place on" /></Reveal>
            <Reveal className="mx-auto mt-14 max-w-5xl" delay={0.12}>
              <div className="date-frame relative border border-gold/45 px-5 pt-14 pb-[4.5rem] text-center sm:px-12 sm:pt-16 sm:pb-32">
                <CornerOrnaments corners="bottom" />
                <div className="relative grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:gap-8">
                  <div className="md:text-right">
                    <p className="text-[10px] tracking-[0.3em] text-gold uppercase">{wedding.ceremony.displayDay}</p>
                    <p className="mt-2 font-display text-2xl italic text-ivory/85">{wedding.ceremony.displayTime}</p>
                  </div>
                  <div className="flex items-center justify-center gap-4 sm:gap-6">
                    <span className="font-display text-7xl leading-none text-gold-light sm:text-8xl lg:text-9xl">10</span>
                    <span className="h-20 w-px bg-gold/35 sm:h-28" />
                    <div className="text-left">
                      <span className="block font-display text-3xl leading-none tracking-wide text-ivory sm:text-4xl">JANUARY</span>
                      <span className="mt-2 block font-display text-4xl leading-none text-gold sm:text-5xl">2027</span>
                    </div>
                  </div>
                  <div className="md:text-left">
                    <p className="text-[10px] tracking-[0.3em] text-gold uppercase">{wedding.ceremony.city}</p>
                    {wedding.ceremony.hijriDate ? <p className="mt-2 text-xs leading-5 text-ivory/65 italic">{wedding.ceremony.hijriDate}</p> : null}
                  </div>
                </div>
                <Countdown />
              </div>
            </Reveal>
            <Reveal className="mt-10 text-center" delay={0.2}>
              <a href="#events" className="inline-flex min-h-12 items-center gap-3 rounded-full border border-gold/55 px-7 text-[10px] font-semibold tracking-[0.22em] text-gold-light uppercase transition hover:bg-gold hover:text-emerald-deep focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold">
                Explore the celebrations <CalendarDays className="size-4" aria-hidden="true" />
              </a>
            </Reveal>
          </div>
        </section>

        <section id="events" className="relative px-5 py-24 sm:px-8 sm:py-32">
          <div className="mx-auto max-w-7xl">
            <Reveal><SectionHeading eyebrow="Three moments to cherish" title="Celebrations & Ceremonies" description="From the sacred Nikah to an evening of togetherness, we would be honoured to share every moment with you." /></Reveal>
            <div className="mt-14 grid gap-6 md:grid-cols-3">
              {wedding.events.map((event, index) => <EventCard key={event.id} event={event} index={index} />)}
            </div>
          </div>
        </section>

        <section id="venue" className="bg-secondary/55 px-5 py-24 sm:px-8 sm:py-32">
          <div className="mx-auto max-w-6xl">
            <Reveal><SectionHeading eyebrow="Where we celebrate" title="The Walima Venue" description="Join us for dinner, heartfelt conversations, and an evening filled with warm wishes." /></Reveal>
            <Reveal className="mt-14 overflow-hidden rounded-sm border border-gold/45 bg-card shadow-elegant" delay={0.1}>
              <div className="grid lg:grid-cols-[0.85fr_1.15fr]">
                <div className="relative flex flex-col justify-center px-8 py-20 sm:px-12 sm:py-24 lg:px-14">
                  <CornerOrnaments size="sm" />
                  <div className="relative">
                    <div className="location-pin mx-auto grid size-16 place-items-center rounded-full border border-gold/45 bg-primary text-gold-light lg:mx-0"><MapPin className="size-7" strokeWidth={1.3} aria-hidden="true" /></div>
                    <p className="mt-7 text-center text-[10px] tracking-[0.25em] text-primary uppercase lg:text-left">Walima dinner · 11 January</p>
                    <h3 className="mt-4 text-center font-display text-4xl leading-tight text-balance text-foreground lg:text-left">{wedding.venue.name}</h3>
                    <p className="mt-4 text-center text-sm leading-7 text-muted-foreground lg:text-left">{wedding.venue.address}<br />Monday at 7:30 p.m.</p>
                    <a href={wedding.venue.mapUrl} target="_blank" rel="noreferrer" className="mx-auto mt-8 flex min-h-12 w-full max-w-sm items-center justify-center gap-3 rounded-sm bg-primary px-6 text-[10px] font-semibold tracking-[0.2em] text-primary-foreground uppercase transition hover:bg-emerald focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary" aria-label="Get directions to Saisudha Function Hall (opens in a new tab)">
                      <NavigationIcon className="size-4" aria-hidden="true" /> Get directions
                    </a>
                  </div>
                </div>
                <div className="map-frame min-h-90 border-t border-gold/30 bg-secondary lg:min-h-125 lg:border-t-0 lg:border-l">
                  <iframe title="Map showing Saisudha Function Hall in Vijayawada" src={wedding.venue.embedUrl} className="h-full min-h-90 w-full border-0 lg:min-h-125" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
                </div>
              </div>
            </Reveal>
            <Reveal className="mx-auto mt-8 max-w-3xl text-center" delay={0.15}>
              <a href={wedding.events[0]?.mapUrl} target="_blank" rel="noreferrer" className="inline-flex max-w-full items-center gap-2 border-b border-gold-dark/50 pb-1 text-[10px] leading-5 font-semibold tracking-[0.14em] text-primary uppercase transition hover:border-primary sm:tracking-[0.18em]">
                <MapPin className="size-3.5 shrink-0" aria-hidden="true" /> Nikah: Near Aqsa Masjid, Sanathnagar <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
              </a>
            </Reveal>
          </div>
        </section>

        <section className="pattern-dark relative overflow-hidden bg-primary px-5 py-28 text-ivory sm:px-8 sm:py-36">
          <div className="dua-glow pointer-events-none absolute top-1/2 left-1/2 size-125 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/15 blur-3xl" />
          <Reveal className="relative mx-auto max-w-4xl text-center">
            <GeometricStar className="slow-spin mx-auto size-20 text-gold sm:size-24" />
            <p className="mt-8 text-[10px] font-semibold tracking-[0.34em] text-gold uppercase">A prayer for our journey</p>
            <blockquote className="mt-7 font-display text-[2rem] leading-[1.25] font-medium tracking-[-0.02em] text-balance italic sm:text-5xl sm:leading-[1.2] lg:text-6xl">“{wedding.messages.dua}”</blockquote>
            <div className="mx-auto mt-9 w-56 text-gold"><OrnamentDivider /></div>
            <p className="mt-6 text-xs tracking-[0.2em] text-ivory/60 uppercase">Ameen</p>
          </Reveal>
        </section>

        <section id="family" className="relative px-5 py-24 sm:px-8 sm:py-32">
          <div className="mx-auto max-w-5xl">
            <Reveal><SectionHeading eyebrow="With the blessings of our parents and families" title="Together, we invite you" description={wedding.messages.family} /></Reveal>
            <div className="relative mt-14 grid gap-6 md:grid-cols-2">
              <Reveal className="family-card relative h-full border border-gold/35 bg-card px-8 py-[4.5rem] text-center sm:px-12 sm:py-24">
                <CornerOrnaments size="sm" />
                <p className="text-[9px] font-semibold tracking-[0.26em] text-primary uppercase">The groom's family</p>
                <h3 className="mt-4 font-display text-3xl leading-tight text-balance text-foreground sm:text-4xl">{wedding.host.name}</h3>
                <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-pretty text-muted-foreground">Requests the honour of your gracious presence at the marriage of his elder son, {wedding.couple.groom}.</p>
              </Reveal>
              <Reveal className="family-card relative h-full border border-gold/35 bg-card px-8 py-[4.5rem] text-center sm:px-12 sm:py-24" delay={0.12}>
                <CornerOrnaments size="sm" />
                <p className="text-[9px] font-semibold tracking-[0.26em] text-primary uppercase">The bride's family</p>
                <h3 className="mt-4 font-display text-3xl leading-tight text-balance text-foreground sm:text-4xl">{wedding.brideFamily.parent}</h3>
                <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-pretty text-muted-foreground">With loving memories and prayers, we celebrate the marriage of {wedding.couple.bride}, elder daughter of {wedding.brideFamily.parent}.</p>
              </Reveal>
            </div>
            <Reveal className="mt-10 text-center" delay={0.18}>
              <p className="mx-auto max-w-xs font-display text-2xl leading-snug text-balance text-primary italic sm:max-w-none">With best compliments from near & dear</p>
            </Reveal>
          </div>
        </section>

        <section className="closing-scene pattern-dark relative overflow-hidden bg-emerald-deep px-5 py-28 text-center text-ivory sm:px-8 sm:py-36">
          <div className="closing-particles pointer-events-none absolute inset-0" aria-hidden="true">
            {Array.from({ length: 24 }, (_, index) => (
              <span key={index} style={{ left: `${(index * 37) % 100}%`, top: `${(index * 53) % 100}%`, animationDelay: `${(index % 8) * -0.7}s` }} />
            ))}
          </div>
          <div className="closing-lantern closing-lantern-left pointer-events-none absolute top-0 left-[8%] sm:left-[15%]" aria-hidden="true"><span /></div>
          <div className="closing-lantern closing-lantern-right pointer-events-none absolute top-0 right-[8%] sm:right-[15%]" aria-hidden="true"><span /></div>
          <Reveal className="relative mx-auto max-w-4xl">
            <p className="font-arabic text-3xl leading-[1.9] text-gold-light sm:text-4xl" dir="rtl" lang="ar">جَزَاكَ ٱللَّٰهُ خَيْرًا</p>
            <div className="mx-auto mt-7 w-40 text-gold"><OrnamentDivider /></div>
            <h2 className="mt-8 font-display text-4xl leading-[1.1] font-medium tracking-[-0.03em] text-balance sm:text-6xl lg:text-7xl">{wedding.messages.closing}</h2>
            <p className="mt-6 font-display text-3xl leading-tight text-gold-light italic sm:mt-7 sm:text-4xl">{wedding.messages.gratitude}</p>
            <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-ivory/65">With love and prayers,<br /><span className="font-display text-2xl text-ivory">{wedding.couple.groomShort} & {wedding.couple.brideShort}</span></p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <a href="#welcome" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-gold/45 px-7 text-[10px] font-semibold tracking-[0.2em] text-gold-light uppercase transition hover:border-gold hover:bg-gold/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold">Back to the beginning <ArrowUpRight className="size-4 -rotate-45" aria-hidden="true" /></a>
            </div>
          </Reveal>
          <footer className="relative mx-auto mt-24 flex max-w-6xl flex-col items-center gap-3 border-t border-gold/20 pt-7 text-[9px] tracking-[0.22em] text-ivory/45 uppercase sm:flex-row sm:justify-between">
            <span>{wedding.couple.groomShort} & {wedding.couple.brideShort}</span>
            <span>10.01.2027 · Vijayawada</span>
            <span>In shaa Allah</span>
          </footer>
        </section>
      </main>
    </motion.div>
  );
}

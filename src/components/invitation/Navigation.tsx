import { wedding } from "@/config/wedding";
import { MusicButton } from "./Music";

const links = [
  { href: "#our-story", label: "Our story" },
  { href: "#events", label: "Events" },
  { href: "#venue", label: "Venue" },
];

export function Navigation() {
  return (
    <nav className="fixed inset-x-0 top-0 z-40 border-b border-gold/15 bg-emerald-deep/90 text-ivory backdrop-blur-xl" aria-label="Invitation navigation">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
        <a href="#welcome" className="flex items-center gap-3 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold" aria-label="Back to the welcome section">
          <span className="grid size-9 place-items-center rounded-full border border-gold/55 font-display text-sm text-gold-light">{wedding.couple.monogram}</span>
          <span className="hidden font-display text-lg italic text-ivory sm:block">{wedding.couple.groomShort} & {wedding.couple.brideShort}</span>
        </a>
        <div className="flex items-center gap-5 sm:gap-8">
          {links.map((link) => (
            <a key={link.href} href={link.href} className="hidden text-[10px] tracking-[0.18em] text-ivory/70 uppercase transition hover:text-gold-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold md:block">
              {link.label}
            </a>
          ))}
          <MusicButton />
        </div>
      </div>
    </nav>
  );
}

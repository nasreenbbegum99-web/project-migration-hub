import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

export function OrnamentDivider({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`w-full ${className}`}
      viewBox="0 0 320 30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M0 15H119M201 15H320" stroke="currentColor" strokeWidth="0.7" />
      <path d="M116 15C128 15 132 4 143 4C151 4 153 11 160 15C167 11 169 4 177 4C188 4 192 15 204 15C192 15 188 26 177 26C169 26 167 19 160 15C153 19 151 26 143 26C132 26 128 15 116 15Z" stroke="currentColor" strokeWidth="0.9" />
      <circle cx="160" cy="15" r="3" fill="currentColor" />
      <circle cx="108" cy="15" r="1.5" fill="currentColor" />
      <circle cx="212" cy="15" r="1.5" fill="currentColor" />
    </svg>
  );
}

export function GeometricStar({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <path d="M50 3L62 30L85 15L70 38L97 50L70 62L85 85L62 70L50 97L38 70L15 85L30 62L3 50L30 38L15 15L38 30L50 3Z" stroke="currentColor" strokeWidth="1" />
      <circle cx="50" cy="50" r="17" stroke="currentColor" strokeWidth="0.7" />
      <circle cx="50" cy="50" r="4" fill="currentColor" />
    </svg>
  );
}

const cornerPositions = {
  lg: {
    top: ["top-4 left-4", "top-4 right-4 rotate-90"],
    bottom: ["bottom-4 right-4 rotate-180", "bottom-4 left-4 -rotate-90"],
    size: "size-12 sm:size-24",
  },
  sm: {
    top: ["top-3 left-3 sm:top-4 sm:left-4", "top-3 right-3 rotate-90 sm:top-4 sm:right-4"],
    bottom: ["bottom-3 right-3 rotate-180 sm:right-4 sm:bottom-4", "bottom-3 left-3 -rotate-90 sm:bottom-4 sm:left-4"],
    size: "size-10 sm:size-14",
  },
} as const;

/**
 * Decorative frame corners. Containers must keep vertical padding larger than the
 * ornament (lg: 4rem / 7rem from sm, sm: 3.25rem / 4.5rem from sm) so text never touches it.
 * Use corners="bottom" on arch-topped frames, where top corners would cross the curve.
 */
export function CornerOrnaments({
  size = "lg",
  corners = "all",
}: {
  size?: "sm" | "lg";
  corners?: "all" | "bottom";
}) {
  const set = cornerPositions[size];
  const positions = corners === "bottom" ? set.bottom : [...set.top, ...set.bottom];
  return (
    <>
      {positions.map((position) => (
        <svg key={position} className={`pointer-events-none absolute text-gold/65 ${set.size} ${position}`} viewBox="0 0 100 100" fill="none" aria-hidden="true">
          <path d="M4 96V42C4 21 21 4 42 4H96M15 96V48C15 30 30 15 48 15H96" stroke="currentColor" strokeWidth="1" />
          <path d="M25 62C39 61 45 52 43 38C57 40 65 33 64 20M42 70C56 69 65 58 63 46M32 32C39 26 48 29 49 37C50 45 41 49 35 44C29 39 32 32 32 32Z" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="5" cy="96" r="2.5" fill="currentColor" />
          <circle cx="96" cy="5" r="2.5" fill="currentColor" />
        </svg>
      ))}
    </>
  );
}

export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 42 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: reducedMotion ? 0 : 0.85, delay: reducedMotion ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  dark = false,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  dark?: boolean;
}) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <p className={`mx-auto max-w-xs text-[10px] leading-5 font-semibold tracking-[0.24em] text-balance uppercase sm:max-w-none sm:text-xs sm:tracking-[0.32em] ${dark ? "text-gold" : "text-primary"}`}>
        {eyebrow}
      </p>
      <h2 className={`mt-4 font-display text-4xl leading-[1.1] font-medium tracking-[-0.025em] text-balance sm:text-5xl lg:text-6xl ${dark ? "text-ivory" : "text-foreground"}`}>
        {title}
      </h2>
      <div className={`mx-auto mt-5 w-44 ${dark ? "text-gold" : "text-gold-dark"}`}>
        <OrnamentDivider />
      </div>
      {description && (
        <p className={`mx-auto mt-5 max-w-2xl text-sm leading-7 text-pretty sm:text-base ${dark ? "text-ivory/70" : "text-muted-foreground"}`}>
          {description}
        </p>
      )}
    </div>
  );
}

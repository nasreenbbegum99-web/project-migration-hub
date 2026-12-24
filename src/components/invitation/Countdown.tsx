import { useEffect, useMemo, useState } from "react";
import { wedding } from "@/config/wedding";
import { getCountdown } from "@/lib/countdown";

export function Countdown() {
  const target = useMemo(() => new Date(wedding.ceremony.dateISO), []);
  const [value, setValue] = useState(() => getCountdown(target, new Date()));

  useEffect(() => {
    const timer = setInterval(() => setValue(getCountdown(target, new Date())), 1000);
    return () => clearInterval(timer);
  }, [target]);

  if (value.isComplete) {
    return (
      <p className="mt-10 font-display text-3xl text-balance italic text-gold-light" role="status">
        Alhamdulillah, our celebration has begun.
      </p>
    );
  }

  const units = [
    { label: "Days", value: value.days },
    { label: "Hours", value: value.hours },
    { label: "Minutes", value: value.minutes },
    { label: "Seconds", value: value.seconds },
  ];

  return (
    <div className="mx-auto mt-10 grid max-w-3xl grid-cols-4 gap-2 sm:gap-4" aria-label="Countdown to the Nikah" role="timer">
      {units.map((unit) => (
        <div key={unit.label} className="relative border-x border-gold/25 px-1 py-3 first:border-l-0 last:border-r-0 sm:px-4">
          <span className="block font-display text-4xl leading-none text-gold-light lining-nums tabular-nums sm:text-6xl">
            {String(unit.value).padStart(2, "0")}
          </span>
          <span className="mt-2 block text-[8px] tracking-[0.14em] text-ivory/60 uppercase sm:text-[10px] sm:tracking-[0.22em]">
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  );
}

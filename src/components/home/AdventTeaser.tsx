import Link from "next/link";
import { AdventSymbol } from "@/components/promo/AdventSymbols";
import { Highlight } from "@/components/ui/Highlight";
import { ArrowRight } from "@/components/ui/Icons";
import { ADVENT, adventCopy } from "@/content/advent";
import { localeHref, type Locale } from "@/lib/i18n/config";

const FUTURE = ["bg-green text-soft", "bg-lind text-moss", "bg-okker text-moss", "bg-soft text-moss", "bg-moss text-okker"];

/** Home teaser while the advent calendar runs (1 to 24 December): a small board of the 24 doors, today's glowing. */
export function AdventTeaser({ locale, today }: { locale: Locale; today: number }) {
  if (today < 1 || today > 24) return null;
  const t = adventCopy(locale);
  const n = (s: string) => s.replaceAll("{n}", String(today));
  return (
    <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8" aria-labelledby="advent-teaser-title">
      <Link
        href={localeHref(locale, ADVENT.page)}
        className="advent-hero group grid gap-8 overflow-hidden rounded-[var(--radius-panel)] bg-moss-deep p-6 text-soft sm:p-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-12"
      >
        <div>
          <p className="text-sm font-medium text-okker">{t.teaserKicker}</p>
          <h2 id="advent-teaser-title" className="h2 mt-2 text-balance">
            <Highlight text={n(t.teaserTitle)} tone="dark" />
          </h2>
          <p className="mt-3 max-w-md text-lg leading-relaxed text-soft/80">{t.teaserText}</p>
          <span className="btn mt-6 bg-okker text-moss group-hover:bg-okker/90">
            {n(t.teaserCta)} <ArrowRight width={16} height={16} />
          </span>
        </div>
        <ol className="grid grid-cols-6 gap-1.5 sm:grid-cols-8 sm:gap-2" aria-hidden>
          {Array.from({ length: 24 }, (_, i) => i + 1).map((day) => {
            const isToday = day === today;
            const past = day < today;
            const look = isToday ? "bg-okker text-moss advent-mini-today" : past ? "bg-white/5 text-soft/35" : FUTURE[(day * 3) % FUTURE.length];
            return (
              <li key={day} className={`relative flex aspect-square flex-col justify-between rounded-lg p-1.5 sm:rounded-xl sm:p-2 ${look}`}>
                {isToday && <AdventSymbol index={day} className="h-1/2 w-1/2" />}
                <span className={`ml-auto mt-auto font-semibold tabular-nums leading-none ${isToday ? "text-lg sm:text-2xl" : "text-xs sm:text-sm"}`}>{day}</span>
                {!past && !isToday && <span className="absolute inset-[3px] rounded-[7px] border border-dashed border-current opacity-25 sm:rounded-[10px]" />}
              </li>
            );
          })}
        </ol>
      </Link>
    </section>
  );
}

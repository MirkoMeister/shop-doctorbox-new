import Link from "next/link";
import { AdventSymbol } from "@/components/promo/AdventSymbols";
import { ADVENT, adventCopy } from "@/content/advent";
import { localeHref, type Locale } from "@/lib/i18n/config";

/**
 * Today's advent door in the home hero (1 to 24 December). On hover or focus it swings ajar and shows
 * the 20 % behind it; a click leads to the calendar. `compact` is the inline version for phones.
 */
export function HeroAdventDoor({ locale, today, compact = false }: { locale: Locale; today: number; compact?: boolean }) {
  if (today < 1 || today > 24) return null;
  const t = adventCopy(locale);
  const cta = t.teaserCta.replace("{n}", String(today));
  return (
    <Link
      href={localeHref(locale, ADVENT.page)}
      aria-label={`${t.teaserKicker}: ${cta}`}
      className={compact ? "hero-door group flex items-center gap-4" : "hero-door group flex flex-col items-center gap-3"}
    >
      <span className={`advent-frame block shrink-0 ${compact ? "h-28 w-24" : "h-56 w-44"}`} data-today>
        <span className="absolute inset-0 flex flex-col items-center justify-center rounded-[18px] bg-okker text-moss shadow-[inset_0_3px_14px_rgba(10,58,35,0.25)]">
          <span className={`font-semibold leading-none ${compact ? "text-xl" : "text-3xl"}`}>−{ADVENT.percent} %</span>
        </span>
        <span className="advent-door absolute inset-0">
          <span className="advent-face advent-front bg-green text-okker">
            <AdventSymbol index={today} className={compact ? "h-8 w-8" : "h-14 w-14"} />
            <span className={`advent-number ${compact ? "text-4xl" : "text-7xl"}`}>{today}</span>
            {!compact && <span className="advent-today-tag">{t.today}</span>}
            <span className="advent-knob" />
          </span>
          <span className="advent-face advent-back" />
        </span>
      </span>
      <span className={compact ? "text-sm text-soft/90" : "text-center text-sm font-medium text-soft"}>
        {compact && <span className="block text-okker">{t.teaserKicker}</span>}
        <span className="inline-flex items-center gap-1 underline-offset-4 group-hover:underline">{cta}</span>
      </span>
    </Link>
  );
}

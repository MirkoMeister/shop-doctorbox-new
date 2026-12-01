import type { Metadata } from "next";
import Link from "next/link";
import { AdventCalendar, type AdventDoor } from "@/components/promo/AdventCalendar";
import { Highlight } from "@/components/ui/Highlight";
import { ArrowRight } from "@/components/ui/Icons";
import { ADVENT, adventCode, adventCopy, adventToday } from "@/content/advent";
import { formatMoney, shopifyImage } from "@/lib/format";
import { localeHref } from "@/lib/i18n/config";
import { resolveLocale } from "@/lib/locale-params";
import { pageMetadata } from "@/lib/seo";
import { getAllProducts } from "@/lib/shopify/queries";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await resolveLocale(params);
  const t = adventCopy(locale);
  return pageMetadata(locale, ADVENT.page, { title: t.metaTitle, description: t.metaDescription, noIndex: adventToday() > 24 });
}

/**
 * Advent calendar: 24 doors, one home test per day at 20 %. Rendered per request so the new door is there
 * at midnight. Outside production, ?tag=N pretends it is the N-th of December (preview only).
 */
export default async function AdventPage({ params, searchParams }: Props) {
  const { locale } = await resolveLocale(params);
  const t = adventCopy(locale);
  const sp = await searchParams;
  const preview = process.env.NODE_ENV !== "production" ? Number(sp.tag) : NaN;
  const today = Number.isInteger(preview) && preview >= 0 && preview <= 25 ? preview : adventToday();

  const all = await getAllProducts(locale).catch(() => []);
  const productPath = (handle: string) => localeHref(locale, `/products/${handle}`);

  const doors: AdventDoor[] = ADVENT.layout.map(([day, size]) => {
    const state = day > today ? "locked" : day === today ? "today" : "past";
    if (state === "locked") return { day, size, state };
    const handle = ADVENT.doors[day];
    const p = all.find((x) => x.handle === handle);
    if (!p) return { day, size, state };
    const price = p.priceRange.minVariantPrice;
    const deal = (parseFloat(price.amount) * (1 - ADVENT.percent / 100)).toFixed(2);
    const saved = (parseFloat(price.amount) - parseFloat(deal)).toFixed(2);
    const code = adventCode(day);
    return {
      day,
      size,
      state,
      deal: {
        title: p.title.replace(/\s+[-|–]\s+.*$/, ""),
        image: p.featuredImage ? shopifyImage(p.featuredImage.url, 600) : null,
        price: formatMoney(price, locale),
        dealPrice: formatMoney({ amount: deal, currencyCode: price.currencyCode }, locale),
        saved: formatMoney({ amount: saved, currencyCode: price.currencyCode }, locale),
        code,
        href: state === "today" ? `${localeHref(locale, `/discount/${code}`)}?redirect=${encodeURIComponent(productPath(handle))}` : productPath(handle),
        available: p.availableForSale,
      },
    };
  });

  return (
    <>
      <section data-hero="dark" className="advent-hero relative -mt-[72px] overflow-hidden bg-moss-deep text-soft lg:-mt-[88px]">
        <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-[7.5rem] sm:px-6 lg:px-8 lg:pb-20 lg:pt-[10rem]">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
            <div>
              <p className="text-sm font-medium text-okker">{t.kicker}</p>
              <h1 className="h-display mt-3 text-balance">
                <Highlight text={t.title} tone="dark" />
              </h1>
            </div>
            <p className="max-w-xl text-lg leading-relaxed text-soft/85 lg:pb-2">{t.lead}</p>
          </div>

          {today > 24 ? (
            <div className="mt-10 max-w-xl rounded-[var(--radius-card)] bg-white/10 p-6">
              <h2 className="h3">{t.endedTitle}</h2>
              <p className="mt-2 text-soft/80">{t.endedText}</p>
              <Link href={localeHref(locale, "/collections")} className="btn btn-on-dark mt-5">
                {t.endedCta} <ArrowRight width={16} height={16} />
              </Link>
            </div>
          ) : (
            <div className="mt-10 lg:mt-14">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
                <h2 className="h3 text-balance">
                  <Highlight text={t.calendarTitle} tone="dark" />
                </h2>
                <p className="text-sm text-soft/70">{today === 0 ? t.beforeNote : t.calendarHint}</p>
              </div>
              <AdventCalendar doors={doors} copy={t} />
            </div>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <section className="mt-16 rounded-[var(--radius-panel)] bg-soft p-6 sm:p-10" aria-labelledby="how-title">
          <h2 id="how-title" className="h2 text-balance">
            <Highlight text={t.howTitle} />
          </h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-3">
            {t.steps.map((s, i) => (
              <li key={s.title} className="rounded-[var(--radius-card)] bg-white p-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-okker text-sm font-semibold text-moss">{i + 1}</span>
                <h3 className="mt-4 font-semibold text-moss">{s.title}</h3>
                <p className="mt-1.5 text-[0.95rem] leading-relaxed text-ink-muted">{s.text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-xs leading-snug text-ink-muted">{t.finePrint}</p>
        </section>
      </div>
    </>
  );
}

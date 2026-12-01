import type { Metadata } from "next";
import { AdventTeaser } from "@/components/home/AdventTeaser";
import { Hero } from "@/components/home/Hero";
import { adventToday } from "@/content/advent";
import {
  BlogTeasers,
  CategoryField,
  HowItWorks,
  SectionHeading,
  TrustBand,
} from "@/components/home/Sections";
import { InsuranceCard } from "@/components/home/InsuranceCard";
import { NewsletterSection } from "@/components/home/NewsletterSection";
import { StiSpotlight } from "@/components/home/StiSpotlight";
import { SupplementsSpotlight } from "@/components/home/SupplementsSpotlight";
import { TassoBanner } from "@/components/home/TassoBanner";
import { SecurityTrust } from "@/components/product/SecurityTrust";
import { ProductGrid } from "@/components/product/ProductCard";
import { localeHref } from "@/lib/i18n/config";
import { resolveLocale } from "@/lib/locale-params";
import { pageMetadata } from "@/lib/seo";
import { shopRating } from "@/lib/reviews/shop-rating";
import { getShopReviewSummary } from "@/lib/reviews/etrusted";
import {
  getAllProducts,
  getCollection,
  getLatestArticles,
  getNavCollections,
  TOP_PICKS_COLLECTION,
} from "@/lib/shopify/queries";

export const revalidate = 300;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, dict } = await resolveLocale(params);
  return {
    ...pageMetadata(locale, "/", { title: dict.meta.defaultTitle }),
    title: { absolute: dict.meta.defaultTitle },
  };
}

export default async function HomePage({ params }: Props) {
  const { locale, dict } = await resolveLocale(params);
  const [collections, topPicks, allProducts, articles] = await Promise.all([
    getNavCollections(locale),
    getCollection(TOP_PICKS_COLLECTION, locale),
    getAllProducts(locale),
    getLatestArticles(locale, 3),
  ]);

  // Trusted Shops shop rating as on the profile (same as the footer); product ratings only as fallback
  const shop = await getShopReviewSummary();
  const rating = shop ? { value: shop.rating, count: shop.count } : shopRating(allProducts);

  // "Most ordered": the curated top picks, ordered by how many customers reviewed them (our best
  // proxy for orders), filled up to two full rows with the most-reviewed other tests
  // The two all-round checks always belong in; STI tests are capped at two so the row shows the breadth of the range
  const curatedIds = new Set((topPicks?.products ?? []).map((p) => p.id));
  const PINNED = ["rundum-check-fur-frauen", "rundum-check-fur-manner"];
  const EXCLUDED = ["darmkrebsvorsorge"]; // editorial choice (CEO)
  const isSti = (p: (typeof allProducts)[number]) => /^STI\b/i.test(p.title);
  const ranked = allProducts
    .filter((p) => p.availableForSale && p.biomarkers.length > 0 && (curatedIds.has(p.id) || p.ratingCount > 0) && !PINNED.includes(p.handle) && !EXCLUDED.includes(p.handle))
    .sort((a, b) => b.ratingCount - a.ratingCount || Number(curatedIds.has(b.id)) - Number(curatedIds.has(a.id)));
  const pinned = PINNED.map((h) => allProducts.find((p) => p.handle === h)).filter((p): p is (typeof allProducts)[number] => Boolean(p));
  const picks: typeof allProducts = [];
  let sti = 0;
  for (const p of ranked) {
    if (picks.length >= 8 - pinned.length) break;
    if (isSti(p)) {
      if (sti >= 2) continue;
      sti++;
    }
    picks.push(p);
  }
  picks.splice(2, 0, ...pinned); // all-round checks right after the two strongest sellers
  const tassoProducts = ["rundum-check-fur-frauen", "rundum-check-fur-manner"]
    .map((h) => allProducts.find((p) => p.handle === h))
    .filter((p): p is (typeof allProducts)[number] => Boolean(p));

  return (
    <>
      <Hero locale={locale} dict={dict} rating={rating} adventDay={adventToday()} />
      <CategoryField collections={collections} locale={locale} dict={dict} />
      {/* after the category card: that card overlaps the hero on purpose */}
      <AdventTeaser locale={locale} today={adventToday()} />
      <StiSpotlight products={allProducts} locale={locale} dict={dict} />

      {tassoProducts.length > 0 && (
        <TassoBanner locale={locale} dict={dict} products={tassoProducts} />
      )}

      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title={dict.home.topPicksTitle}
          text={dict.home.topPicksText}
          action={{
            label: dict.home.allTests,
            href: localeHref(locale, "/collections"),
          }}
        />
        <ProductGrid
          products={picks}
          locale={locale}
          dict={dict}
          priorityCount={4}
        />
      </section>

      <SupplementsSpotlight products={allProducts} locale={locale} />

      <HowItWorks dict={dict} />
      <TrustBand dict={dict} />
      {/* results in the app, encryption, TÜV NORD certificates (issue #13) */}
      <SecurityTrust locale={locale} />
      <BlogTeasers articles={articles} locale={locale} dict={dict} />
      <NewsletterSection locale={locale} dict={dict} />
      <InsuranceCard dict={dict} />
    </>
  );
}

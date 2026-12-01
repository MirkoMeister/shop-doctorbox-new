import { NextResponse, type NextRequest } from "next/server";
import { ADVENT, adventCode, adventPrice, adventToday, berlinDate } from "@/content/advent";
import { shopifyImage } from "@/lib/format";
import { getAllProducts } from "@/lib/shopify/queries";

export const runtime = "nodejs";

/**
 * Advent calendar for the DoctorBox app: the doors that are due (today and earlier, Berlin time), never a
 * future one. `offerActive` is true only for today's door; earlier doors are shown at the regular price,
 * as on the web. Outside production, ?tag=N pretends it is the N-th of December (testing only).
 */
export async function GET(req: NextRequest) {
  const preview = process.env.NODE_ENV !== "production" ? Number(req.nextUrl.searchParams.get("tag")) : NaN;
  const testing = Number.isInteger(preview) && preview >= 0 && preview <= 25;
  const day = testing ? preview : adventToday();
  const today = testing && day >= 1 && day <= 24 ? `${ADVENT.year}-12-${String(day).padStart(2, "0")}` : berlinDate();
  const status = day === 0 ? "before" : day > 24 ? "ended" : "running";

  let products: Awaited<ReturnType<typeof getAllProducts>> = [];
  if (day > 0) {
    try {
      products = await getAllProducts("de");
    } catch (e) {
      console.error("[advent]", e);
      return NextResponse.json({ error: "products_unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
    }
  }

  const doors = [];
  for (let d = 1; d <= Math.min(day, 24); d++) {
    const handle = ADVENT.doors[d];
    const p = products.find((x) => x.handle === handle);
    if (!p) continue; // product unpublished: the app shows the door as locked
    const price = p.priceRange.minVariantPrice;
    doors.push({
      day: d,
      code: adventCode(d),
      handle,
      title: p.title.replace(/\s+[-|–]\s+.*$/, ""),
      regularPrice: Number(price.amount),
      adventPrice: Number(adventPrice(price.amount)),
      currency: price.currencyCode,
      imageUrl: p.featuredImage ? shopifyImage(p.featuredImage.url, 800) : null,
      offerActive: d === day,
      available: p.availableForSale,
    });
  }

  return NextResponse.json(
    { today, status, percent: ADVENT.percent, firstDay: `${ADVENT.year}-12-01`, lastDay: `${ADVENT.year}-12-24`, doors },
    // short cache so a new door appears within about a minute after midnight
    { headers: { "Cache-Control": "public, max-age=60, s-maxage=60" } },
  );
}

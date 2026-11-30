import { NextResponse, type NextRequest } from "next/server";
import { BLOG_BASE, GUIDE_BASE } from "@/lib/content/guides";
import { legacyTarget } from "@/lib/legacy-urls";
import { AI_SOURCE_COOKIE, aiSource, encodeAiSource } from "@/lib/cart/ai-source";

/**
 * URL strategy (mirrors the old Shopify store so rankings carry over):
 *  - German is the default and has no prefix:      /products/x
 *  - English lives under /en:                       /en/products/x
 *  - /de-at and /en-at (old market URLs) → 301 to the plain locale
 *  - editorial content keeps the Shopify URLs (/blogs/<blog>/<slug>, /pages/<handle>);
 *    the short preview URLs (/ratgeber/<slug>, /blog/<slug>) 301 to them and
 *    /pages/gesundheitsblog → /blog (overview across all blogs)
 *  - internal routing happens under /[locale], so "/" is rewritten to "/de"
 */
export function proxy(request: NextRequest) {
  const response = route(request);
  // First page of a visit from an AI assistant: remember the assistant for the cart (lib/cart/ai-source.ts).
  // Session cookie, first source wins; only for pages, never for files or API calls.
  if (!request.cookies.has(AI_SOURCE_COOKIE) && !isAsset(request.nextUrl.pathname)) {
    const source = aiSource(request.nextUrl.searchParams.get("utm_source"), request.headers.get("referer"));
    if (source) {
      response.cookies.set(AI_SOURCE_COOKIE, encodeAiSource(source, request.nextUrl.pathname), {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
      });
    }
  }
  return response;
}

const isAsset = (pathname: string) =>
  pathname.startsWith("/_next") ||
  pathname.startsWith("/api") ||
  pathname.startsWith("/.well-known") ||
  pathname.startsWith("/brand") ||
  pathname === "/sitemap.xml" ||
  pathname === "/robots.txt" ||
  /\.[a-z0-9]+$/i.test(pathname);

function route(request: NextRequest): NextResponse {
  const { pathname, search } = request.nextUrl;

  // Static files, Next internals and API routes pass through
  if (isAsset(pathname)) return NextResponse.next();

  const redirect = (to: string, keepSearch = true) => {
    const url = request.nextUrl.clone();
    const [path, qs] = to.split("?");
    url.pathname = path || "/";
    url.search = qs ? `?${qs}` : keepSearch ? search : "";
    return NextResponse.redirect(url, 301);
  };

  // Old market prefixes and an explicit /de prefix
  for (const [from, to] of [
    ["/de-at", ""],
    ["/en-at", "/en"],
    ["/de", ""],
  ] as const) {
    if (pathname === from || pathname.startsWith(`${from}/`)) {
      const rest = pathname.slice(from.length);
      return redirect(`${to}${rest}` || "/");
    }
  }

  // Split locale prefix for the content redirects below
  const en = pathname === "/en" || pathname.startsWith("/en/");
  const prefix = en ? "/en" : "";
  const bare = en ? pathname.slice(3) || "/" : pathname;

  // Legacy paths
  const legacy: Record<string, string> = {
    "/collections/all": "/collections",
    "/pages/unsere-heimtests": "/collections",
    // Italian market was not carried over: its collection and blog point to the German sexual-health content
    "/collections/salute-sessuale": "/collections/sexuelle-gesundheit",
    "/blogs/blog-salute-sessuale": "/blogs/blog-sexuelle-gesundheit",
    // translated blog handle from the old English sitemap
    "/blogs/blog-sexual-health": "/blogs/blog-sexuelle-gesundheit",
  };
  // Shopify cart permalinks (/cart/<variant>:<qty>[,…], /cart/c/<token>): Google Merchant Center
  // direct checkout and old links. The cart lives on the Shopify checkout domain, so send them there
  // (302: the domain may change). Query (discount, attributes, UTM) is kept.
  // Merchant Center fills {id} in its template (/cart/{id}:1) with the feed ID of the Shopify app,
  // shopify_<country>_<product>_<variant>, which Shopify does not understand: keep only the variant.
  const cartPath = bare
    .replace(/%3A/gi, ":")
    .replace(/%2C/gi, ",")
    .replace(/shopify_[A-Z]{2}_\d+_(\d+)(?=:)/g, "$1");
  const permalink = cartPath.match(/^\/cart\/(\d+:\d+(?:,\d+:\d+)*|c\/[\w-]+)\/?$/);
  if (permalink) {
    const host = process.env.SHOPIFY_ONLINE_STORE_DOMAIN || "checkout.doctorbox.de";
    return NextResponse.redirect(`https://${host}/cart/${permalink[1]}${search}`, 302);
  }

  if (legacy[bare]) return redirect(`${prefix}${legacy[bare]}`);
  const legacyBlog = bare.match(/^\/blogs\/(blog-salute-sessuale|blog-sexual-health)\/[^/]+\/?$/);
  if (legacyBlog) return redirect(`${prefix}/blogs/blog-sexuelle-gesundheit`, false);

  // Dead targets from old content: renamed products, invented English handles, moved articles
  const moved = legacyTarget(pathname);
  if (moved) return redirect(moved, false);

  // Short preview URLs → the canonical Shopify URLs
  if (bare === "/pages/gesundheitsblog") return redirect(`${prefix}${BLOG_BASE}`, false);
  if (bare === "/ratgeber" || bare === "/ratgeber/") return redirect(`${prefix}${GUIDE_BASE}`, false);
  const guide = bare.match(/^\/ratgeber\/([^/]+)\/?$/);
  if (guide) return redirect(`${prefix}/pages/${guide[1]}`, false);

  // English: already prefixed, just continue
  if (en) return NextResponse.next();

  // German: rewrite internally to /de/...
  const url = request.nextUrl.clone();
  url.pathname = `/de${pathname === "/" ? "" : pathname}`;
  url.search = search;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};

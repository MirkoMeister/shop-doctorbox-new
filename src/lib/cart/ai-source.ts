/**
 * Orders from AI assistants (ChatGPT, Perplexity, Copilot, …). Shopify's Agentic report does not cover
 * headless stores, so the shop notes the source itself: the proxy recognises the first page of a visit
 * that came from an assistant (utm_source or the referring host) and keeps only the assistant's name
 * and the landing path in a session cookie. The cart gets both as attributes, which Shopify copies to
 * the order ("Zusätzliche Details" in the admin). No identifier, nothing for third parties.
 */
export const AI_SOURCE_COOKIE = "dbx_ai";

/** Attribute keys on the cart and order */
export const AI_SOURCE_KEY = "KI-Quelle";
export const AI_LANDING_KEY = "KI-Landingpage";

/** assistant name → matches on the referring host or the utm_source value */
const SOURCES: [name: string, pattern: RegExp][] = [
  ["chatgpt", /(^|\.)(chatgpt\.com|openai\.com)$|^chatgpt/i],
  ["perplexity", /(^|\.)perplexity\.ai$|^perplexity/i],
  ["copilot", /(^|\.)copilot\.microsoft\.com$|^copilot/i],
  ["gemini", /(^|\.)gemini\.google\.com$|^gemini/i],
  ["claude", /(^|\.)claude\.ai$|^claude/i],
  ["meta-ai", /(^|\.)meta\.ai$|^meta[._-]?ai/i],
  ["deepseek", /(^|\.)deepseek\.com$|^deepseek/i],
  ["mistral", /(^|\.)chat\.mistral\.ai$|^mistral/i],
  ["grok", /(^|\.)grok\.com$|^grok/i],
];

function match(value: string | null | undefined): string | null {
  const v = value?.trim().toLowerCase();
  if (!v) return null;
  return SOURCES.find(([, re]) => re.test(v))?.[0] ?? null;
}

/** The assistant a request came from, by utm_source first, then by the referring host; null otherwise */
export function aiSource(utmSource: string | null, referer: string | null): string | null {
  const fromUtm = match(utmSource);
  if (fromUtm) return fromUtm;
  if (!referer) return null;
  try {
    return match(new URL(referer).hostname);
  } catch {
    return null;
  }
}

/** Cookie value: "<name>|<landing path>", the path cut to Shopify's attribute length */
export function encodeAiSource(name: string, path: string): string {
  return `${name}|${path.slice(0, 200)}`;
}

export function aiSourceAttributes(cookie: string | undefined): { key: string; value: string }[] {
  if (!cookie) return [];
  const [name, path] = cookie.split("|");
  if (!name || !SOURCES.some(([n]) => n === name)) return [];
  return [{ key: AI_SOURCE_KEY, value: name }, ...(path?.startsWith("/") ? [{ key: AI_LANDING_KEY, value: path }] : [])];
}

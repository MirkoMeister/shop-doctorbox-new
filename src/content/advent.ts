import type { Locale } from "@/lib/i18n/config";

/**
 * Advent calendar 2026: one home test per day, 1 to 24 December (Berlin), 20 % on that day only.
 * Each door has its own Shopify discount code (ADVENT01 … ADVENT24), limited in Shopify to that one product
 * and to that one day (0:00 to 23:59 Berlin). The door links to /discount/CODE?redirect=/products/HANDLE,
 * which applies the code to the cart. A door's product and code reach the browser only once the door is due.
 */
export const ADVENT = {
  year: 2026,
  percent: 20,
  page: "/pages/adventskalender",
  /** day → product handle */
  doors: {
    1: "vitamin-d-test",
    2: "sti-pro-10",
    3: "schilddrusen-check-plus",
    4: "rundum-check-fur-manner",
    5: "cortisol-check",
    6: "rundum-check-fur-frauen",
    7: "hpv-high-risk-typen",
    8: "lipid-check",
    9: "mudigkeits-check",
    10: "allergietest",
    11: "testosteron-test",
    12: "hormon-check-fur-frauen",
    13: "vitamin-b12-vegan-vegetarisch",
    14: "herz-kreislauf-check",
    15: "sti-standard-5",
    16: "enzundungscheck",
    17: "blutzucker-hba1c",
    18: "leber-check",
    19: "bio-age-kit",
    20: "vitamin-rundum-check",
    21: "burnout-stess-check",
    22: "darmkrebsvorsorge",
    23: "fruchtbarkeits-check-fur-frauen",
    24: "nahrstoff-check-premium",
  } as Record<number, string>,
  /**
   * Order and size of the doors on the board, shuffled like a printed calendar. "big" spans 2×2,
   * "wide" 2 columns, "tall" 2 rows; 2 big + 3 wide + 3 tall + 16 single fill a 6 × 6 grid.
   */
  layout: [
    [17, "one"], [4, "one"], [24, "big"], [9, "tall"], [12, "one"],
    [1, "wide"], [20, "one"], [15, "one"],
    [3, "one"], [22, "tall"], [6, "big"], [10, "one"], [19, "one"],
    [2, "one"], [13, "wide"], [8, "one"], [23, "tall"], [11, "one"],
    [5, "one"], [18, "one"], [14, "wide"], [21, "one"], [16, "one"], [7, "one"],
  ] as [number, DoorSize][],
};

export type DoorSize = "one" | "wide" | "tall" | "big";

export const adventCode = (day: number) => `ADVENT${String(day).padStart(2, "0")}`;

/** Today's date in Berlin as "YYYY-MM-DD". */
export function berlinDate(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** Today's day of December in Berlin: 0 before 1 December, 25 after Christmas Eve (campaign over). */
export function adventToday(now = new Date()): number {
  const [y, m, d] = berlinDate(now).split("-").map(Number);
  if (y < ADVENT.year || (y === ADVENT.year && m < 12)) return 0;
  if (y > ADVENT.year || d > 24) return 25;
  return d;
}

/** Advent price of a regular price ("29.99" → "23.99"), in whole cents, as Shopify applies a percentage. */
export function adventPrice(amount: string): string {
  const cents = Math.round(parseFloat(amount) * 100);
  const deal = Math.round((cents * (100 - ADVENT.percent)) / 100);
  return (deal / 100).toFixed(2);
}

export type AdventCopy = {
  metaTitle: string;
  metaDescription: string;
  kicker: string;
  title: string;
  lead: string;
  howShort: string;
  beforeNote: string;
  endedTitle: string;
  endedText: string;
  endedCta: string;
  calendarTitle: string;
  calendarHint: string;
  doorLabel: string;
  doorLocked: string;
  doorToday: string;
  doorPast: string;
  lockedMessage: string;
  lockedTomorrow: string;
  today: string;
  instead: string;
  withCode: string;
  save: string;
  cta: string;
  ctaPast: string;
  codeLabel: string;
  copyCode: string;
  copied: string;
  dealNote: string;
  pastNote: string;
  close: string;
  unavailable: string;
  howTitle: string;
  steps: { title: string; text: string }[];
  finePrint: string;
  /** announcement bar; {n} = today's door */
  bar: string;
  barCta: string;
  until: string;
  teaserKicker: string;
  teaserTitle: string;
  teaserText: string;
  teaserCta: string;
};

const de: AdventCopy = {
  metaTitle: "Adventskalender: jeden Tag ein Heimtest mit 20 % Rabatt",
  metaDescription:
    "Vom 1. bis 24. Dezember öffnest du jeden Tag ein Türchen im DoctorBox Adventskalender. Dahinter wartet ein Heimtest, den es nur an diesem Tag 20 % günstiger gibt.",
  kicker: "1. bis 24. Dezember",
  title: "Unser [[Adventskalender]]",
  lead: "Hinter jedem Türchen steckt ein Heimtest, den es an diesem einen Tag 20 % günstiger gibt. Schau jeden Tag vorbei, ein neues Türchen wartet schon.",
  howShort: "Der Rabatt wird automatisch im Warenkorb abgezogen.",
  beforeNote: "Am 1. Dezember geht das erste Türchen auf.",
  endedTitle: "Alle Türchen sind offen",
  endedText: "Der Adventskalender ist vorbei. Alle Heimtests gibt es weiterhin, und Mira hilft dir beim Auswählen.",
  endedCta: "Alle Heimtests ansehen",
  calendarTitle: "Welches Türchen ist [[heute]] dran?",
  calendarHint: "Tippe auf das Türchen mit dem heutigen Datum.",
  doorLabel: "Türchen {n}",
  doorLocked: "öffnet am {n}. Dezember",
  doorToday: "heute öffnen",
  doorPast: "schon geöffnet",
  lockedMessage: "Türchen {n} öffnet erst am {n}. Dezember. Noch {d} Tage Geduld.",
  lockedTomorrow: "Türchen {n} öffnet morgen.",
  today: "Heute",
  instead: "statt",
  withCode: "nur heute",
  save: "Du sparst {amount}",
  cta: "Zum Test mit 20 % Rabatt",
  ctaPast: "Test ansehen",
  codeLabel: "Code",
  copyCode: "Kopieren",
  copied: "Kopiert",
  dealNote: "Gilt nur heute bis 23:59 Uhr. Der Rabatt wird automatisch im Warenkorb abgezogen.",
  pastNote: "Dieses Türchen war am {n}. Dezember dran. Den Test gibt es weiterhin zum regulären Preis.",
  close: "Schließen",
  unavailable: "Dieser Test ist gerade nicht verfügbar.",
  howTitle: "So funktioniert der [[Kalender]]",
  steps: [
    { title: "Türchen öffnen", text: "Jeden Tag ab 0 Uhr geht ein neues Türchen auf. Dahinter steckt ein Heimtest." },
    { title: "Angebot sichern", text: "Über den Button kommst du zum Test. Der Rabatt-Code wird automatisch in den Warenkorb übernommen." },
    { title: "20 % sparen", text: "Das Angebot gilt nur an diesem Tag bis 23:59 Uhr. Versand in neutraler Verpackung wie immer." },
  ],
  finePrint:
    "Jedes Angebot gilt nur am angegebenen Tag (0:00 bis 23:59 Uhr) und nur für den Test hinter dem Türchen, solange verfügbar. Nicht mit anderen Codes oder Abo-Rabatten kombinierbar. Ein Code pro Bestellung.",
  bar: "Adventskalender: Hinter Türchen {n} wartet heute ein Heimtest mit 20 % Rabatt",
  barCta: "Türchen öffnen",
  until: "heute, 23:59 Uhr",
  teaserKicker: "Adventskalender, 1. bis 24. Dezember",
  teaserTitle: "Was steckt heute hinter [[Türchen {n}]]?",
  teaserText: "Jeden Tag ein Heimtest, den es nur an diesem Tag 20 % günstiger gibt.",
  teaserCta: "Türchen {n} öffnen",
};

const en: AdventCopy = {
  ...de,
  metaTitle: "Advent calendar: a home test at 20% off every day",
  metaDescription: "From 1 to 24 December, open a door in the DoctorBox advent calendar every day. Behind it is a home test that is 20% off on that day only.",
  kicker: "1 to 24 December",
  title: "Our [[advent calendar]]",
  lead: "Behind every door is a home test that is 20% off on that one day. Come back every day, a new door is waiting.",
  howShort: "The discount is taken off automatically in the cart.",
  beforeNote: "The first door opens on 1 December.",
  endedTitle: "All doors are open",
  endedText: "The advent calendar is over. All home tests are still available, and Mira helps you choose.",
  endedCta: "See all home tests",
  calendarTitle: "Which door opens [[today]]?",
  calendarHint: "Tap the door with today's date.",
  doorLabel: "Door {n}",
  doorLocked: "opens on {n} December",
  doorToday: "open today",
  doorPast: "already open",
  lockedMessage: "Door {n} opens on {n} December. {d} more days to wait.",
  lockedTomorrow: "Door {n} opens tomorrow.",
  today: "Today",
  instead: "instead of",
  withCode: "today only",
  save: "You save {amount}",
  cta: "Get the test at 20% off",
  ctaPast: "See the test",
  codeLabel: "Code",
  copyCode: "Copy",
  copied: "Copied",
  dealNote: "Valid today only, until 23:59. The discount is taken off automatically in the cart.",
  pastNote: "This door opened on {n} December. The test is still available at the regular price.",
  close: "Close",
  unavailable: "This test is currently unavailable.",
  howTitle: "How the [[calendar]] works",
  steps: [
    { title: "Open a door", text: "A new door opens every day from midnight. Behind it is a home test." },
    { title: "Get the offer", text: "The button takes you to the test. The discount code is added to your cart automatically." },
    { title: "Save 20%", text: "The offer is valid on that day only, until 23:59. Shipped in neutral packaging as always." },
  ],
  finePrint:
    "Each offer is valid only on the stated day (0:00 to 23:59) and only for the test behind the door, while available. Cannot be combined with other codes or subscription discounts. One code per order.",
  bar: "Advent calendar: behind door {n} there is a home test at 20% off today",
  barCta: "Open the door",
  until: "today, 23:59",
  teaserKicker: "Advent calendar, 1 to 24 December",
  teaserTitle: "What is behind [[door {n}]] today?",
  teaserText: "Every day a home test that is 20% off on that day only.",
  teaserCta: "Open door {n}",
};

export const adventCopy = (locale: Locale): AdventCopy => (locale === "en" ? en : de);

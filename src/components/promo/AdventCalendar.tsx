"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { AdventCopy, DoorSize } from "@/content/advent";
import { CheckIcon } from "@/components/ui/Icons";
import { AdventSymbol, Sparkle } from "./AdventSymbols";

export type AdventDoor = {
  day: number;
  size: DoorSize;
  state: "locked" | "today" | "past";
  /** only for doors that are due; locked doors carry nothing about their content */
  deal?: {
    title: string;
    image: string | null;
    price: string;
    dealPrice: string;
    saved: string;
    code: string;
    /** /discount/CODE?redirect=/products/x for today, the product page for past days */
    href: string;
    available: boolean;
  };
};

type Copy = Pick<
  AdventCopy,
  | "doorLabel" | "doorLocked" | "doorToday" | "doorPast" | "lockedMessage" | "lockedTomorrow" | "today" | "instead" | "withCode"
  | "save" | "cta" | "ctaPast" | "codeLabel" | "dealNote" | "pastNote" | "close" | "unavailable" | "copyCode" | "copied"
>;

const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));

const SIZE: Record<DoorSize, string> = {
  one: "",
  wide: "col-span-2",
  tall: "row-span-2",
  big: "col-span-2 row-span-2",
};

/** door colours from the brand palette: [face, text] */
const FACES = [
  "bg-moss text-okker",
  "bg-green text-soft",
  "bg-lind text-moss",
  "bg-okker text-moss",
  "bg-soft-deep text-green",
  "bg-soft text-moss",
];

/* ---------- opened doors, remembered per browser ---------- */

const STORE_KEY = "dbx_advent_2026";
const listeners = new Set<() => void>();
function readOpened(): string {
  try {
    return localStorage.getItem(STORE_KEY) ?? "";
  } catch {
    return "";
  }
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
function rememberOpened(day: number) {
  try {
    const days = new Set(readOpened().split(",").filter(Boolean));
    days.add(String(day));
    localStorage.setItem(STORE_KEY, [...days].join(","));
  } catch {
    /* private mode: the door simply closes again on reload */
  }
  listeners.forEach((l) => l());
}

/* ---------- calendar ---------- */

export function AdventCalendar({ doors, copy }: { doors: AdventDoor[]; copy: Copy }) {
  const stored = useSyncExternalStore(subscribe, readOpened, () => "");
  const [justOpened, setJustOpened] = useState<number[]>([]);
  const opened = useMemo(() => new Set([...stored.split(",").filter(Boolean).map(Number), ...justOpened]), [stored, justOpened]);
  const [shaking, setShaking] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [detail, setDetail] = useState<AdventDoor | null>(null);
  const symbolOf = (day: number) => doors.findIndex((d) => d.day === day);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const open = useCallback(
    (door: AdventDoor) => {
      if (door.state === "locked") {
        const today = doors.find((d) => d.state === "today")?.day ?? 0;
        const wait = door.day - today;
        setShaking(door.day);
        setMessage(wait === 1 ? fill(copy.lockedTomorrow, { n: door.day }) : fill(copy.lockedMessage, { n: door.day, d: wait }));
        return;
      }
      setMessage("");
      setJustOpened((o) => [...o, door.day]);
      rememberOpened(door.day);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setDetail(door), reduced ? 0 : 1050);
    },
    [doors, copy],
  );

  return (
    <>
      <ul className="advent-board grid grid-flow-dense grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3 lg:grid-cols-6 lg:gap-4">
        {doors.map((door, i) => (
          <li key={door.day} className={SIZE[door.size]}>
            <Door
              door={door}
              symbol={i}
              isOpen={door.state !== "locked" && opened.has(door.day)}
              animate={justOpened.includes(door.day)}
              shaking={shaking === door.day}
              onShakeEnd={() => setShaking(null)}
              onOpen={() => open(door)}
              onDetail={() => setDetail(door)}
              copy={copy}
            />
          </li>
        ))}
      </ul>
      <p className="mt-4 min-h-6 text-center text-sm font-medium text-moss" role="status" aria-live="polite">
        {message}
      </p>
      <DealDialog door={detail} symbol={detail ? symbolOf(detail.day) : 0} onClose={() => setDetail(null)} copy={copy} />
    </>
  );
}

function Door({
  door,
  symbol,
  isOpen,
  animate,
  shaking,
  onShakeEnd,
  onOpen,
  onDetail,
  copy,
}: {
  door: AdventDoor;
  symbol: number;
  isOpen: boolean;
  animate: boolean;
  shaking: boolean;
  onShakeEnd: () => void;
  onOpen: () => void;
  onDetail: () => void;
  copy: Copy;
}) {
  const face = FACES[(door.day * 5) % FACES.length];
  const big = door.size === "big";
  const status = door.state === "locked" ? fill(copy.doorLocked, { n: door.day }) : door.state === "today" ? copy.doorToday : copy.doorPast;
  const d = door.deal;

  return (
    <div className="advent-frame h-full" data-today={door.state === "today" || undefined}>
      {/* behind the door */}
      {door.state !== "locked" && (
        <button
          type="button"
          onClick={onDetail}
          tabIndex={isOpen ? 0 : -1}
          aria-hidden={!isOpen}
          className="advent-inside group absolute inset-0 flex flex-col text-left"
          aria-label={d ? `${fill(copy.doorLabel, { n: door.day })}: ${d.title}` : fill(copy.doorLabel, { n: door.day })}
        >
          {d?.image ? (
            <span className={`relative block min-h-0 flex-1 ${animate ? "advent-reveal" : ""}`}>
              <Image src={d.image} alt="" fill sizes={big ? "(min-width: 1024px) 360px, 66vw" : "(min-width: 1024px) 180px, 33vw"} className="object-contain p-2 sm:p-3" />
            </span>
          ) : (
            <span className="flex flex-1 items-center justify-center p-3 text-center text-xs text-ink-muted">{copy.unavailable}</span>
          )}
          {d && (
            <span className="hidden truncate border-t border-line px-2.5 py-1.5 text-xs font-medium text-moss sm:block">{d.title}</span>
          )}
          <span className="absolute left-2 top-2 flex items-center gap-1">
            <span className="rounded-full bg-moss px-2 py-0.5 text-[0.7rem] font-semibold tabular-nums text-soft">{door.day}</span>
            {door.state === "today" && <span className="rounded-full bg-okker px-2 py-0.5 text-[0.7rem] font-semibold text-moss">−20 %</span>}
          </span>
          {animate && (
            <span className="pointer-events-none absolute inset-0" aria-hidden>
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <Sparkle key={i} className="advent-spark absolute left-1/2 top-1/2 h-3 w-3 text-okker sm:h-4 sm:w-4" style={{ "--a": `${i * 45 + 20}deg`, "--delay": `${300 + (i % 3) * 70}ms` } as React.CSSProperties} />
              ))}
            </span>
          )}
        </button>
      )}

      {/* the door itself */}
      <button
        type="button"
        onClick={onOpen}
        onAnimationEnd={onShakeEnd}
        data-open={isOpen || undefined}
        data-shake={shaking || undefined}
        data-instant={(isOpen && !animate) || undefined}
        tabIndex={isOpen ? -1 : 0}
        aria-hidden={isOpen}
        aria-label={`${fill(copy.doorLabel, { n: door.day })}, ${status}`}
        className="advent-door absolute inset-0"
      >
        <span className={`advent-face advent-front ${face}`}>
          <AdventSymbol index={symbol} className={big ? "h-1/3 w-1/3 opacity-90" : "h-[38%] w-[38%] opacity-90"} />
          <span className={`advent-number ${big ? "text-[clamp(3.5rem,9vw,6rem)]" : door.size === "one" ? "text-[clamp(1.75rem,4.5vw,2.75rem)]" : "text-[clamp(2.25rem,6vw,3.5rem)]"}`}>{door.day}</span>
          {door.state === "today" && <span className="advent-today-tag">{copy.today}</span>}
          <span className="advent-knob" aria-hidden />
        </span>
        <span className="advent-face advent-back" aria-hidden />
      </button>
    </div>
  );
}

/* ---------- detail ---------- */

function DealDialog({ door, symbol, onClose, copy }: { door: AdventDoor | null; symbol: number; onClose: () => void; copy: Copy }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (door && !el.open) el.showModal();
    if (!door && el.open) el.close();
  }, [door]);

  const d = door?.deal;
  const today = door?.state === "today";

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="advent-dialog m-auto w-[min(28rem,calc(100vw-2rem))] rounded-[var(--radius-card)] bg-white p-0 text-ink shadow-float backdrop:bg-moss-deep/60"
      aria-labelledby="advent-dialog-title"
    >
      {door && (
        <div className="relative">
          <button type="button" onClick={onClose} className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-moss hover:bg-soft" aria-label={copy.close}>
            <svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
          <div className={`relative flex items-center justify-center ${FACES[(door.day * 5) % FACES.length]} px-6 pb-4 pt-6`}>
            <AdventSymbol index={symbol} className="absolute left-5 top-5 h-10 w-10 opacity-60" />
            {d?.image && (
              <span className="relative block aspect-[4/3] w-full max-w-[17rem] overflow-hidden rounded-2xl bg-white">
                <Image src={d.image} alt="" fill sizes="272px" className="object-contain p-3" />
              </span>
            )}
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-sm font-medium text-green">{fill(copy.doorLabel, { n: door.day })}</p>
            <h2 id="advent-dialog-title" className="mt-1 text-xl font-semibold leading-snug text-moss">
              {d?.title ?? copy.unavailable}
            </h2>
            {d && today && (
              <>
                <p className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="text-2xl font-semibold tabular-nums text-green">{d.dealPrice}</span>
                  <span className="text-sm text-ink-muted">{copy.withCode}</span>
                  <s className="text-sm tabular-nums text-ink-muted">
                    <span className="sr-only">{copy.instead} </span>
                    {d.price}
                  </s>
                </p>
                <p className="mt-1 text-sm font-medium text-moss">{fill(copy.save, { amount: d.saved })}</p>
                <CodeChip code={d.code} copy={copy} />
                {d.available ? (
                  <a href={d.href} className="btn btn-primary mt-5 w-full justify-center">
                    {copy.cta}
                  </a>
                ) : (
                  <p className="mt-5 text-sm text-ink-muted">{copy.unavailable}</p>
                )}
                <p className="mt-3 text-xs leading-snug text-ink-muted">{copy.dealNote}</p>
              </>
            )}
            {d && !today && (
              <>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-muted">{fill(copy.pastNote, { n: door.day })}</p>
                <p className="mt-3 text-lg font-semibold tabular-nums text-moss">{d.price}</p>
                <a href={d.href} className="btn btn-secondary mt-5 w-full justify-center">
                  {copy.ctaPast}
                </a>
              </>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}

/** the day's code with a one-tap copy; where the clipboard is blocked (no HTTPS), the code gets selected instead */
function CodeChip({ code, copy }: { code: string; copy: Copy }) {
  const [done, setDone] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  async function onCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setDone(true);
      setTimeout(() => setDone(false), 2500);
    } catch {
      if (ref.current) window.getSelection()?.selectAllChildren(ref.current);
    }
  }
  return (
    <p className="mt-4 inline-flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border-2 border-dashed border-okker bg-okker/15 py-1.5 pl-3 pr-1.5 text-sm">
      <span className="text-ink-muted">{copy.codeLabel}</span>
      <span ref={ref} className="select-all font-semibold tracking-[0.1em] text-moss">
        {code}
      </span>
      <button type="button" onClick={onCopy} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-okker px-3 text-sm font-semibold text-moss transition-colors hover:bg-okker/80" aria-live="polite">
        {done ? (
          <>
            <CheckIcon width={14} height={14} /> {copy.copied}
          </>
        ) : (
          copy.copyCode
        )}
      </button>
    </p>
  );
}

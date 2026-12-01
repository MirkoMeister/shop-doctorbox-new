/** Line-drawn Christmas symbols for the advent doors (24 × 24, stroke = currentColor). */
const SYMBOLS: React.ReactNode[] = [
  // star
  <path key="star" d="M12 2.8l2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z" />,
  // tree
  <g key="tree">
    <path d="M12 2.5 6.8 9.6h2.6l-4 5.4h2.9L4.4 20.5h15.2L15.7 15h2.9l-4-5.4h2.6z" />
    <path d="M12 20.5v2" />
  </g>,
  // bauble
  <g key="bauble">
    <circle cx="12" cy="14.2" r="6.8" />
    <path d="M10 7.6V5.4h4v2.2M12 5.4V3.2M5.6 12.6c4.2 2 8.6 2 12.8 0" />
  </g>,
  // snowflake
  <g key="snow">
    <path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6" />
    <path d="m9.6 4.3 2.4 2.3 2.4-2.3M9.6 19.7l2.4-2.3 2.4 2.3M4.7 10.9l3.2-.8-.9-3.2M19.3 13.1l-3.2.8.9 3.2M7 16.9l.9-3.2-3.2-.8M17 7.1l-.9 3.2 3.2.8" />
  </g>,
  // bell
  <g key="bell">
    <path d="M6.2 16.8V11a5.8 5.8 0 0 1 11.6 0v5.8l1.7 2.2h-15z" />
    <path d="M12 3.4v1.8M10.4 21.3a1.8 1.8 0 0 0 3.2 0" />
  </g>,
  // candle
  <g key="candle">
    <rect x="8.8" y="10" width="6.4" height="11.5" rx="1" />
    <path d="M12 3c1.9 2 1.9 4.3 0 5.2-1.9-.9-1.9-3.2 0-5.2zM15.2 13c-1 0-1.2 1.6-2.2 1.6" />
  </g>,
  // gift
  <g key="gift">
    <rect x="4.2" y="10.4" width="15.6" height="10.6" rx="1" />
    <rect x="3" y="7" width="18" height="3.4" rx="1" />
    <path d="M12 7v14M12 7C10.3 3.6 6.4 4 8 7M12 7c1.7-3.4 5.6-3 4 0" />
  </g>,
  // candy cane
  <g key="cane">
    <path d="M9.2 21.5V8.2a3.8 3.8 0 0 1 7.6 0v1.6" />
    <path d="m9.2 17.4 2.2-1.2M9.2 13l2.2-1.2M12.3 5.2l.6 2.5M16.8 8.3l-2.3.6" />
  </g>,
  // gingerbread heart
  <g key="heart">
    <path d="M12 20.4C5.3 15.7 3.2 12.3 3.2 9.1a4.3 4.3 0 0 1 8.8-2.4 4.3 4.3 0 0 1 8.8 2.4c0 3.2-2.1 6.6-8.8 11.3z" />
    <path d="M6.4 10.2c1-.9 2-.9 2.9 0s1.9.9 2.8 0 1.9-.9 2.8 0 1.9.9 2.8 0" />
  </g>,
  // moon and star
  <g key="moon">
    <path d="M14.6 3.6a8.6 8.6 0 1 0 5.8 11.6 7 7 0 0 1-5.8-11.6z" />
    <path d="M19 3.2v3.4M17.3 4.9h3.4" />
  </g>,
  // mitten
  <g key="mitten">
    <path d="M8 21.2v-6.8L5.4 10.8a2 2 0 0 1 3.2-2.4l.4.5V6.2a4 4 0 0 1 8 0v15z" />
    <path d="M8 17.8h9" />
  </g>,
  // holly
  <g key="holly">
    <path d="M12 12.6c-4 .2-7.6-2.2-8.6-5.6 3.6-.6 7.1 1.4 8.6 5.6zM12 12.6c4 .2 7.6-2.2 8.6-5.6-3.6-.6-7.1 1.4-8.6 5.6z" />
    <circle cx="10.2" cy="15.6" r="1.6" />
    <circle cx="13.8" cy="15.6" r="1.6" />
    <circle cx="12" cy="18.6" r="1.6" />
  </g>,
];

/** `index`: position on the board, so neighbouring doors never share a symbol */
export function AdventSymbol({ index, className }: { index: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {SYMBOLS[index % SYMBOLS.length]}
    </svg>
  );
}

/** a small four-point sparkle, for the burst when a door opens */
export function Sparkle({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden>
      <path d="M12 0c.9 6.3 5.1 10.6 12 12-6.9 1.4-11.1 5.7-12 12-.9-6.3-5.1-10.6-12-12C6.9 10.6 11.1 6.3 12 0z" fill="currentColor" />
    </svg>
  );
}

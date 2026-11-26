import type { CSSProperties } from "react";
import { formatPrice } from "@/lib/format";

// A price, or during a sale (site.sale) the regular price crossed out with
// the sale price in red beside it. `className` styles the main price;
// onDark uses a red badge so it still reads on dark backgrounds.
export function Price({
  cents,
  was,
  className = "",
  style,
  onDark = false,
}: {
  cents: number | null;
  was?: number | null;
  className?: string;
  style?: CSSProperties;
  onDark?: boolean;
}) {
  if (was == null || cents == null || was <= cents) {
    return (
      <span className={className} style={style}>
        {formatPrice(cents)}
      </span>
    );
  }
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2">
      <span className={`${className} !text-[0.7em] line-through decoration-2 opacity-70`} style={{ ...style, textShadow: "none" }}>
        <span className="sr-only">Was </span>
        {formatPrice(was)}
      </span>
      <span
        className={onDark ? `${className} !text-white rounded-xl bg-holiday-red px-2` : `${className} !text-holiday-red`}
        style={style}
      >
        <span className="sr-only">Now </span>
        {formatPrice(cents)}
      </span>
    </span>
  );
}

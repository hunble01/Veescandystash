import { GummyBear, Lollipop, PeachRing, Sparkle, WrappedCandy, candyColours as k } from "./Candies";

// Big Black Friday banner (Vee, 2026-11-26). Shown only while a sale price is
// active (site.sale), so it disappears with the sale. Text comes from props.
export function SaleBanner({ title, line, ends, className = "" }: { title: string; line: string; ends?: string; className?: string }) {
  return (
    <section
      aria-label={title}
      className={`relative overflow-hidden rounded-[var(--radius-card)] border-[3px] border-ink bg-ink px-5 py-8 text-center text-white shadow-[var(--shadow-pop-lg)] sm:px-10 sm:py-10 ${className}`}
    >
      {/* Candy flying round the edges */}
      <GummyBear c={k.orange} className="absolute -top-3 -left-2 w-14 rotate-[-18deg] motion-safe:animate-[float_4s_ease-in-out_infinite] sm:w-20" />
      <PeachRing className="absolute -right-3 -bottom-4 w-16 motion-safe:animate-[float_5s_ease-in-out_infinite] sm:w-24" />
      <Lollipop c={k.pink} className="absolute top-3 -right-1 hidden w-12 rotate-12 sm:block" />
      <WrappedCandy c={k.teal} className="absolute bottom-2 left-3 hidden w-16 -rotate-12 sm:block" />
      <Sparkle c={k.orange} className="absolute top-6 left-[22%] w-5 motion-safe:animate-pulse" />
      <Sparkle c={k.pink} className="absolute right-[20%] bottom-6 w-6 motion-safe:animate-pulse" />

      <p className="relative inline-block -rotate-2 rounded-full border-[3px] border-white bg-holiday-red px-4 py-1 text-sm font-extrabold tracking-[0.2em] uppercase motion-safe:animate-[wiggle_1.2s_ease-in-out_infinite]">
        🖤 Live now
      </p>
      <h2 className="relative mt-4 font-display text-5xl leading-none text-orange uppercase sm:text-7xl" style={{ textShadow: "3px 4px 0 #e85d82" }}>
        {title}
      </h2>
      <p className="relative mx-auto mt-4 max-w-md text-xl font-extrabold sm:text-2xl">{line}</p>
      {ends && (
        <p className="relative mt-4 inline-block rounded-full bg-white px-4 py-1.5 text-sm font-extrabold text-ink">⏰ {ends}</p>
      )}
    </section>
  );
}

// Small rotated "Black Friday deal" sticker for a product on sale.
export function SaleBadge({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p
      className={`inline-block -rotate-1 rounded-full border-[3px] border-ink bg-ink px-4 py-1.5 font-extrabold text-white shadow-[var(--shadow-pop)] ${className}`}
    >
      {children}
    </p>
  );
}

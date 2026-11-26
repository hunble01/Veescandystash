"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Lollipop, Sparkle, candyColours as k } from "@/components/Candies";
import { ButtonLink } from "@/components/ui";

// News pop-up (site.popup; Vee, 2026-11-24: "Black Friday sales coming soon").
// Shown a few seconds after a visitor arrives, then once more 2 minutes after
// they close it (Vee, 2026-11-26), then never again for that popup id; never
// on login/account/checkout pages, and hides itself after endsAt.
// ?popup-preview on any page opens it right away.
const SKIP = ["/sign-in", "/sign-up", "/account", "/checkout", "/studio"];
const TIMES = 2; // how many times each visitor sees it
const AGAIN_MS = 2 * 60 * 1000; // wait after closing before showing it again

// What this browser has seen: { n: times closed, at: when it may show next }.
function readSeen(key: string): { n: number; at: number } {
  const raw = localStorage.getItem(key);
  if (!raw) return { n: 0, at: 0 };
  if (raw === "1") return { n: TIMES, at: 0 }; // closed under the old once-only rule
  try {
    const v = JSON.parse(raw);
    return { n: Number(v.n) || 0, at: Number(v.at) || 0 };
  } catch {
    return { n: TIMES, at: 0 };
  }
}

export type NewsPopupProps = {
  id: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  text?: string;
  cta: string;
  href: string;
  endsAt: string;
};

export function NewsPopup({ id, eyebrow, title, subtitle, text, cta, href, endsAt }: NewsPopupProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const key = `vcs-popup-${id}`;

  useEffect(() => {
    if (window.location.search.includes("popup-preview")) {
      const t = setTimeout(() => setOpen(true), 300);
      return () => clearTimeout(t);
    }
    if (Date.now() >= Date.parse(endsAt) || SKIP.some((p) => pathname.startsWith(p))) return;
    let seen;
    try {
      seen = readSeen(key);
    } catch {
      return; // storage blocked: don't risk showing it on every page
    }
    if (seen.n >= TIMES) return;
    const t = setTimeout(() => setOpen(true), Math.max(3000, seen.at - Date.now()));
    return () => clearTimeout(t);
  }, [pathname, endsAt, key]);

  function close() {
    setOpen(false);
    try {
      const n = readSeen(key).n + 1;
      localStorage.setItem(key, JSON.stringify({ n, at: Date.now() + AGAIN_MS }));
    } catch {}
  }

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4" onClick={close}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="news-popup-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md animate-[pop-in_400ms_both] rounded-[var(--radius-card)] border-[3px] border-ink bg-cream px-6 pt-12 pb-8 text-center shadow-[var(--shadow-pop-lg)] sm:px-10 sm:pt-14 sm:pb-10"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute top-3 right-3 grid h-10 w-10 place-items-center rounded-full border-2 border-ink bg-white text-xl font-bold hover:bg-pink-soft"
        >
          ×
        </button>
        <Lollipop aria-hidden c={k.pink} className="absolute -top-10 left-5 w-16 -rotate-12 sm:w-20" />
        <Sparkle aria-hidden c={k.teal} className="absolute top-6 right-16 w-5" />

        <p className="text-base font-extrabold tracking-[0.18em] text-pink-deep uppercase">{eyebrow}</p>
        <h2 id="news-popup-title" className="mt-3 text-[clamp(2.8rem,11vw,3.6rem)] leading-none text-orange text-pop">
          {title}
        </h2>
        {subtitle ? <p className="mt-2 font-display text-3xl text-pink">{subtitle}</p> : null}
        {text ? <p className="mx-auto mt-4 max-w-sm text-lg font-semibold text-ink-soft">{text}</p> : null}

        <ButtonLink href={href} onClick={close} className="mt-6 w-full text-lg">
          {cta}
        </ButtonLink>
        <button type="button" onClick={close} className="mt-3 text-sm font-bold text-ink-soft underline underline-offset-4">
          Close
        </button>
      </div>
    </div>
  );
}

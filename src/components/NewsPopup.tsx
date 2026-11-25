"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Lollipop, Sparkle, candyColours as k } from "@/components/Candies";
import { ButtonLink } from "@/components/ui";

// News pop-up (site.popup; Vee, 2026-11-24: "Black Friday sales coming soon").
// Shown once per browser for each popup id, a few seconds after a visitor
// arrives; never on login/account/checkout pages, and hides itself after
// endsAt. ?popup-preview on any page opens it right away.
const SKIP = ["/sign-in", "/sign-up", "/account", "/checkout", "/studio"];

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
    try {
      if (localStorage.getItem(key)) return;
    } catch {
      return; // storage blocked: don't risk showing it on every page
    }
    const t = setTimeout(() => setOpen(true), 3000);
    return () => clearTimeout(t);
  }, [pathname, endsAt, key]);

  function close() {
    setOpen(false);
    try {
      localStorage.setItem(key, "1");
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
        className="relative w-full max-w-sm animate-[pop-in_400ms_both] rounded-[var(--radius-card)] border-[3px] border-ink bg-cream px-6 pt-10 pb-7 text-center shadow-[var(--shadow-pop-lg)]"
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
        <Lollipop aria-hidden c={k.pink} className="absolute -top-8 left-5 w-14 -rotate-12" />
        <Sparkle aria-hidden c={k.teal} className="absolute top-6 right-16 w-5" />

        <p className="text-sm font-extrabold tracking-[0.18em] text-pink-deep uppercase">{eyebrow}</p>
        <h2 id="news-popup-title" className="mt-2 text-[2.6rem] leading-none text-orange text-pop">
          {title}
        </h2>
        {subtitle ? <p className="mt-1 font-display text-2xl text-pink">{subtitle}</p> : null}
        {text ? <p className="mx-auto mt-4 max-w-xs font-semibold text-ink-soft">{text}</p> : null}

        <ButtonLink href={href} onClick={close} className="mt-5 w-full">
          {cta}
        </ButtonLink>
        <button type="button" onClick={close} className="mt-3 text-sm font-bold text-ink-soft underline underline-offset-4">
          Close
        </button>
      </div>
    </div>
  );
}

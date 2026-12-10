"use client";

import { useAuth } from "@clerk/nextjs";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Lollipop, Sparkle, candyColours as k } from "@/components/Candies";
import { ButtonLink } from "@/components/ui";
import { WelcomeCode } from "@/components/WelcomeCode";

// Account welcome pop-up (Vee, 2026-11-05; back at 10% on 2026-12-09):
// "create an account to get 10% off your first order". The code
// (site.welcomeCode) is emailed once per account after sign-up. Shown once
// per browser, a few seconds after a new visitor arrives; never to logged-in
// customers or on login/account/checkout pages.
// ?welcome-preview on any page opens it right away.
// Comes back once, 2 minutes after the × (Vee, 2026-12-09), then never again.
// Tapping "Create my account" stops it for good.
const KEY = "vcs-welcome10-seen";
const TIMES = 2; // how many times each visitor sees it
const AGAIN_MS = 2 * 60 * 1000; // wait after closing before showing it again

// What this browser has seen: { n: times closed, at: when it may show next }.
function readSeen(): { n: number; at: number } {
  const raw = localStorage.getItem(KEY);
  if (!raw) return { n: 0, at: 0 };
  try {
    const v = JSON.parse(raw);
    return { n: Number(v.n) || 0, at: Number(v.at) || 0 };
  } catch {
    return { n: TIMES, at: 0 };
  }
}
const SKIP = ["/sign-in", "/sign-up", "/account", "/checkout", "/studio"];

export function AccountWelcomePopup({ percent, invite = true }: { percent: number; invite?: boolean }) {
  const { isLoaded, isSignedIn, userId } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // Set right after sign-up: the code to show on screen (Vee, 2026-12-09).
  const [gift, setGift] = useState<{ code: string; percent: number } | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Once logged in, ask the server to email the welcome code. The server
  // only ever sends it once per account; this flag just avoids extra calls.
  useEffect(() => {
    if (!isLoaded || !isSignedIn || !userId) return;
    const flag = `vcs-welcome-code-${userId}`;
    try {
      if (localStorage.getItem(flag)) return;
      localStorage.setItem(flag, "1");
    } catch {}
    fetch("/api/account/welcome", { method: "POST" })
      .then((r) => r.json())
      .then((d) => {
        if (d?.code && d?.percent) {
          setOpen(false);
          setGift({ code: d.code, percent: d.percent });
        }
      })
      .catch(() => {});
  }, [isLoaded, isSignedIn, userId]);

  useEffect(() => {
    // Preview link for Vee: ?welcome-preview opens the pop-up (no code in it).
    if (window.location.search.includes("welcome-preview")) {
      const t = setTimeout(() => setOpen(true), 300);
      return () => clearTimeout(t);
    }
    if (!invite || !isLoaded || isSignedIn || SKIP.some((p) => pathname.startsWith(p))) return;
    let seen;
    try {
      seen = readSeen();
    } catch {
      return; // storage blocked: don't risk showing it on every page
    }
    if (seen.n >= TIMES) return;
    const t = setTimeout(() => setOpen(true), Math.max(3000, seen.at - Date.now()));
    return () => clearTimeout(t);
  }, [invite, isLoaded, isSignedIn, pathname]);

  function close() {
    setOpen(false);
    try {
      localStorage.setItem(KEY, JSON.stringify({ n: readSeen().n + 1, at: Date.now() + AGAIN_MS }));
    } catch {}
  }

  // "Create my account": never show it again in this browser.
  function done() {
    setOpen(false);
    try {
      localStorage.setItem(KEY, JSON.stringify({ n: TIMES, at: 0 }));
    } catch {}
  }

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (gift) return <GiftDialog code={gift.code} percent={gift.percent} onClose={() => setGift(null)} />;
  if (!open) return null;

  return (
    // Stays open until the × (or Esc) or "Create my account" (Vee, 2026-12-09).
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="welcome-title"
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

        <p className="text-sm font-extrabold tracking-[0.18em] text-pink-deep uppercase">Welcome, sweet tooth!</p>
        <h2 id="welcome-title" className="mt-2 text-[2.6rem] leading-none text-orange text-pop">
          {percent}% off
        </h2>
        <p className="mt-1 font-display text-2xl text-pink">your first order</p>
        <p className="mx-auto mt-4 max-w-xs font-semibold text-ink-soft">
          Create a free account to get {percent}% off your first order.
        </p>
        <ButtonLink href="/sign-up" onClick={done} className="mt-6 w-full">
          Create my account
        </ButtonLink>
      </div>
    </div>
  );
}

// "Welcome! Here's your code", shown once, right after a new account is made.
function GiftDialog({ code, percent, onClose }: { code: string; percent: number; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="gift-title"
        className="relative w-full max-w-sm animate-[pop-in_400ms_both] rounded-[var(--radius-card)] border-[3px] border-ink bg-cream px-6 pt-10 pb-7 text-center shadow-[var(--shadow-pop-lg)]"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 grid h-10 w-10 place-items-center rounded-full border-2 border-ink bg-white text-xl font-bold hover:bg-pink-soft"
        >
          ×
        </button>
        <Lollipop aria-hidden c={k.pink} className="absolute -top-8 left-5 w-14 -rotate-12" />
        <Sparkle aria-hidden c={k.teal} className="absolute top-6 right-16 w-5" />
        <p className="text-sm font-extrabold tracking-[0.18em] text-pink-deep uppercase">Welcome to the stash!</p>
        <h2 id="gift-title" className="mt-2 text-[2.6rem] leading-none text-orange text-pop">
          {percent}% off
        </h2>
        <p className="mt-1 mb-5 font-display text-2xl text-pink">your first order</p>
        <WelcomeCode code={code} percent={percent} onShop={onClose} />
      </div>
    </div>
  );
}

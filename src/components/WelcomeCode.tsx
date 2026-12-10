"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui";
import { saveCode } from "@/lib/cart";

// The welcome code box (Vee, 2026-12-09): shown on screen right after a new
// customer signs up, and on their account page until their first order.
// "Copy" copies it; "Start shopping" also fills it in at the cart.
export function WelcomeCode({ code, percent, onShop }: { code: string; percent: number; onShop?: () => void }) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);

  async function copy() {
    saveCode(code);
    try {
      await navigator.clipboard.writeText(code);
    } catch {}
    setCopied(true);
  }

  function shop() {
    saveCode(code);
    onShop?.();
    router.push("/build-your-stash");
  }

  return (
    <div>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy code ${code}`}
        className="mx-auto flex w-full max-w-xs items-center justify-center gap-3 rounded-2xl border-[3px] border-dashed border-ink bg-white px-4 py-3 hover:bg-pink-soft"
      >
        <span className="font-display text-3xl tracking-wider text-ink">{code}</span>
        <span className="rounded-full bg-teal px-3 py-1 text-xs font-extrabold text-ink uppercase">{copied ? "Copied!" : "Copy"}</span>
      </button>
      <p className="mx-auto mt-3 max-w-xs text-center text-sm font-semibold text-ink-soft">
        Type it in your cart before you check out. {percent}% off your first order. We emailed it to you too.
      </p>
      <div className="mt-4 text-center">
        <Button type="button" onClick={shop} className="w-full max-w-xs">
          Start shopping
        </Button>
      </div>
    </div>
  );
}

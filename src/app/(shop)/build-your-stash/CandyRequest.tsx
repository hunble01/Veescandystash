"use client";

import { useState, useTransition } from "react";
import { submitCandyRequest } from "../actions";
import { Field, Input, describedBy } from "@/components/form";
import { Button } from "@/components/ui";
import type { Errors } from "@/lib/validation";

// "Request a candy" box (Vee, 2026-11-13): shoppers type a candy they'd like
// her to carry. Goes to the Studio's Messages inbox and her email.
export function CandyRequest() {
  const [errors, setErrors] = useState<Errors>({});
  const [result, setResult] = useState<"sent" | "not_configured" | "error" | null>(null);
  const [sending, startSending] = useTransition();

  function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const form = ev.currentTarget;
    const data = new FormData(form);
    if (!String(data.get("candy") ?? "").trim()) {
      setErrors({ candy: "Which candy would you like?" });
      return form.querySelector<HTMLElement>('[name="candy"]')?.focus();
    }
    startSending(async () => {
      const r = await submitCandyRequest(data);
      if (r.status === "invalid") setErrors(r.errors);
      else setResult(r.status);
    });
  }

  const props = (k: string) => ({
    id: `req-${k}`,
    name: k,
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": describedBy(`req-${k}`, { error: errors[k] }),
  });

  return (
    <section aria-labelledby="candy-request" className="mx-auto mt-16 max-w-3xl rounded-[var(--radius-card)] border-[3px] border-ink bg-teal-soft p-6 shadow-[var(--shadow-pop)] sm:p-10">
      <h2 id="candy-request" className="text-[clamp(2rem,6vw,3rem)]">Request a candy</h2>
      {result === "sent" ? (
        <p role="status" className="mt-3 text-lg font-semibold text-ink-soft">
          Thanks! Vee got your request. 🍬
        </p>
      ) : (
        <>
          <p className="mt-2 text-lg font-semibold text-ink-soft">Don’t see your favourite? Tell us which candy you’d love in the stash.</p>
          <form noValidate onSubmit={onSubmit} className="relative mt-6 space-y-5">
            <Field id="req-candy" label="Which candy?" required error={errors.candy}>
              <Input {...props("candy")} placeholder="e.g. Sour Patch Kids Watermelon" maxLength={500} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="req-name" label="Your name" error={errors.name}>
                <Input {...props("name")} autoComplete="name" maxLength={100} />
              </Field>
              <Field id="req-email" label="Email" error={errors.email}>
                <Input type="email" {...props("email")} autoComplete="email" />
              </Field>
            </div>
            <div aria-hidden className="absolute -left-[9999px]">
              <label>
                Website <input name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            {result === "error" && (
              <p role="alert" className="rounded-xl bg-pink-soft px-4 py-3 font-semibold text-pink-deep">
                Sorry, that didn’t send. Please try again in a moment.
              </p>
            )}
            {result === "not_configured" && (
              <p role="alert" className="rounded-xl bg-pink-soft px-4 py-3 font-semibold text-pink-deep">
                Sending isn’t connected yet. Nothing was sent.
              </p>
            )}
            <Button type="submit" disabled={sending} className="w-full sm:w-auto">
              {sending ? "Sending…" : "Send request"}
            </Button>
          </form>
        </>
      )}
    </section>
  );
}

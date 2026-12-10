import Image from "next/image";
import { PhotoPlaceholder } from "@/components/PhotoPlaceholder";
import { Container } from "@/components/ui";
import { site } from "@/config/site";
import type { Accent } from "@/lib/types";

// Three bag-style pictures on the Occasions page, between the holidays and the
// occasions (Vee, 2026-12-09). Driven by site.bagStyles; hidden when empty.
const accents: Accent[] = ["orange", "pink", "teal"];

export function BagStyles() {
  const styles = site.bagStyles;
  if (styles.length === 0) return null;
  return (
    <section aria-labelledby="bag-styles-title" className="border-y-[3px] border-dashed border-ink/15 bg-cream">
      <Container className="py-14">
        <h2 id="bag-styles-title" className="text-center text-[clamp(2.6rem,8vw,4.5rem)] leading-none">Bag styles.</h2>
        <p className="mx-auto mt-5 max-w-2xl text-center text-lg font-medium text-ink-soft sm:text-xl">
          {site.bagStylesIntro}
        </p>
        <ul className="mt-10 grid gap-6 sm:grid-cols-3">
          {styles.map((s, i) => (
            <li
              key={s.name}
              className="overflow-hidden rounded-[var(--radius-card)] border-[3px] border-ink bg-white p-3 shadow-[var(--shadow-pop)]"
            >
              {s.photo ? (
                // Whole bag always shows (photos are different shapes), on a
                // backdrop close to Vee's photo wall.
                <div className="relative aspect-[3/4] overflow-hidden rounded-[calc(var(--radius-card)-0.5rem)] bg-[#d6d0cb]">
                  <Image src={s.photo} alt={s.name} fill sizes="(min-width: 640px) 33vw, 100vw" className="object-contain" />
                </div>
              ) : (
                <PhotoPlaceholder accent={accents[i % accents.length]} className="aspect-[3/4]" />
              )}
              <div className="px-2 pt-4 pb-2 text-center">
                <h3 className="font-display text-2xl font-normal">{s.name}</h3>
                {s.blurb && <p className="mt-1 text-ink-soft">{s.blurb}</p>}
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

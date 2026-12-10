import type { Metadata } from "next";
import { BagStyles } from "@/components/BagStyles";
import { OccasionTile } from "@/components/cards";
import { HolidayBand } from "@/components/HolidayBand";
import { FunTitle } from "@/components/FunTitle";
import { Sprinkles } from "@/components/Sprinkles";
import { ButtonLink, Container } from "@/components/ui";
import { getOccasions, getSeasonalCollections } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Shop by Occasion",
  description: "Candy favours for birthdays, baby showers, gender reveals, graduations, holidays and more.",
};

export default async function OccasionsPage() {
  const [occasions, seasonalCollections] = await Promise.all([getOccasions(), getSeasonalCollections()]);
  return (
    <>
      {/* Sprinkles across the top, thinning out down the page (Vee, 2026-11-05) */}
      <div className="relative">
      <Sprinkles className="h-full" />
      {/* Logo-style title (Vee, 2026-11-05) */}
      <section className="relative border-b-[3px] border-dashed border-ink/15">
        <Container className="py-8 text-center sm:py-10">
          <FunTitle style="logo" lead="Made sweeter for your" main="celebration!" />
          <p className="mx-auto mt-5 max-w-2xl text-base font-bold text-ink-soft sm:text-lg">
            We have themed favours planned and ready for every holiday and occasion. Want something different? We’ll make a custom order just for you.
          </p>
        </Container>
      </section>
      </div>

      {/* Holidays first, then occasions (Vee, 2026-11-24). */}
      <HolidayBand collections={seasonalCollections} title="Holiday stashes." intro="We have themes planned for every holiday, ready for you to order. Tap a holiday to see them." />

      {/* Bag-style pictures between holidays and occasions (Vee, 2026-12-09). */}
      <BagStyles />

      <section aria-labelledby="occasions-title">
        <Container className="pt-14 pb-4">
          <h2 id="occasions-title" className="text-center text-[clamp(2.6rem,8vw,4.5rem)] leading-none">Occasion stashes.</h2>
          <p className="mx-auto mt-5 max-w-2xl text-center text-lg font-medium text-ink-soft sm:text-xl">Birthdays, showers, weddings and more. Tap an occasion to see the favours.</p>
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {/* The Holidays tile is left out here: the holiday band above covers it (Vee, 2026-10-27). */}
            {occasions.filter((o) => o.slug !== "holidays").map((o, i) => (
              <OccasionTile key={o.id} occasion={o} index={i} />
            ))}
          </div>
        </Container>
      </section>

      <Container className="py-14 text-center">
        <h2 className="text-3xl font-semibold">Don’t see your occasion?</h2>
        <p className="mx-auto mt-3 max-w-lg text-lg text-ink-soft">We love a good excuse to celebrate. Tell us what you’re planning.</p>
        <ButtonLink href="/custom-orders" className="mt-6">Request a Custom Order</ButtonLink>
      </Container>
    </>
  );
}

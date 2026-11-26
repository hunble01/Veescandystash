// Vee's Mix (Vee, 2026-11-26): a regular variety bag of Vee's favourites in
// 0.5 lb and 1 lb, same prices as Build Your Stash. Saved as a Studio DRAFT
// (local preview only until published). Replaces the earlier unpublished
// "Vee's Mix Stocking Stuffer" draft, which was the wrong idea.
//   npx tsx --env-file=.env.local scripts/vees-mix-2026-11-26.ts
import { createClient } from "@sanity/client";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const token = process.env.SANITY_API_WRITE_TOKEN;
if (!projectId || !token) throw new Error("Set NEXT_PUBLIC_SANITY_PROJECT_ID and SANITY_API_WRITE_TOKEN in .env.local first.");

const client = createClient({
  projectId,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production",
  apiVersion: "2024-01-01",
  token,
  useCdn: false,
});

async function main() {
  // Only ever a draft (never published), so removing it is safe.
  if (await client.getDocument("product-vees-mix-stocking-stuffer")) throw new Error("The stocking stuffer mix was published; fix by hand.");
  await client.delete("drafts.product-vees-mix-stocking-stuffer").catch(() => {});

  const advent = await client.fetch<number | null>(`*[_type == "product" && slug.current == "christmas-advent-calendar"][0].sortOrder`);
  await client.createOrReplace({
    _id: "drafts.product-vees-mix",
    _type: "product",
    name: "Vee’s Mix",
    slug: { _type: "slug", current: "vees-mix" },
    summary: "A variety bag of Vee’s favourite candies.",
    description: "Can’t decide? Let Vee pick for you! A variety bag filled with Vee’s favourite candies.",
    type: "mix",
    flavour: "surprise",
    accent: "orange",
    sizes: [
      { _key: "half-lb", _type: "sizeVariant", label: "0.5 lb", price: 15.99, weightGrams: 227, active: true },
      { _key: "one-lb", _type: "sizeVariant", label: "1 lb", price: 26.99, weightGrams: 454, active: true },
    ],
    photos: [],
    stockStatus: "unknown",
    active: true,
    sortOrder: (advent ?? 0) + 1,
  });
  console.log("Saved Vee’s Mix (draft) and removed the stocking stuffer mix draft.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

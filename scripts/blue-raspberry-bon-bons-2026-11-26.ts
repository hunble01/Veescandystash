// Vee, 2026-11-26: new candy "Blue Raspberry Bon Bons" (sweet), and no more
// +$1 on Strawberry Bon Bons. Saved as Studio DRAFTS (local preview only
// until published). Photo: public/candies/blue-raspberry-bon-bons.webp.
//   npx tsx --env-file=.env.local scripts/blue-raspberry-bon-bons-2026-11-26.ts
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

type Doc = { _id: string; _type: string; sortOrder?: number } & Record<string, unknown>;

async function main() {
  const straw = (await client.getDocument<Doc>("drafts.candy-strawberry-bon-bons")) ?? (await client.getDocument<Doc>("candy-strawberry-bon-bons"));
  if (!straw) throw new Error("Strawberry Bon Bons not found.");

  // Strawberry: drop the extra charge.
  const { extraCharge: _drop, ...rest } = straw;
  void _drop;
  await client.createOrReplace({ ...rest, _id: "drafts.candy-strawberry-bon-bons" });

  // Blue raspberry: right after strawberry in the list.
  await client.createIfNotExists({
    _id: "drafts.candy-blue-raspberry-bon-bons",
    _type: "candyOption",
    name: "Blue Raspberry Bon Bons",
    category: "sweet",
    inStock: true,
    sortOrder: (straw.sortOrder ?? 0) + 1,
  });
  console.log("Saved drafts: Strawberry Bon Bons (no +$1) and Blue Raspberry Bon Bons.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

// Vee, 2026-12-10: these 6 candies are out of stock. Sets inStock false on the
// published candy (live right away) and on any Studio draft of it.
//   npx tsx --env-file=.env.local scripts/out-of-stock-2026-12-10.ts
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

const names = [
  "Allan Candy Sour Watermelon", // "Watermelon"
  "CCC Sweet Peach Slices", // "Sweet peaches"
  "Kervan Gummi Worms", // "Gummy worms"
  "Huer Mango Frosty", // "Mango candy"
  "Albanese Berry Red Raspberries", // "Red raspberry's"
  "Albanese Sour Gummi Poppers", // "Sour balls" (Vee corrected: not McCormick's Sour Green Apple)
];

async function main() {
  const docs = await client.fetch<{ _id: string; name: string; inStock: boolean | null }[]>(
    `*[_type == "candyOption" && name in $names]{_id, name, inStock}`,
    { names },
  );
  console.table(docs);
  const missing = names.filter((n) => !docs.some((d) => d.name === n));
  if (missing.length) throw new Error("Not found: " + missing.join(", "));
  if (process.argv.includes("--dry")) return;
  const tx = client.transaction();
  for (const d of docs) tx.patch(d._id, { set: { inStock: false } });
  await tx.commit();
  console.log("done: inStock false on", docs.length, "documents");
}

main();

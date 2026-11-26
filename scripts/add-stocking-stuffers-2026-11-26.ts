// Stocking Stuffer (Vee, 2026-11-26): a ready-made $12 bag of candy in
// Christmas colours, chosen by Vee (customers don't pick the candy). Saved as
// a Studio DRAFT so it shows in the local preview (SANITY_PREVIEW_DRAFTS=1)
// but not on the live site until it's published. Also removes the earlier
// "Stocking stuffer" size from the Build Your Own Stash draft. Safe to re-run.
//   npx tsx --env-file=.env.local scripts/add-stocking-stuffers-2026-11-26.ts
import { createReadStream } from "node:fs";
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
  // 1. Take the builder size back out (it was only ever in the draft).
  const draft = await client.getDocument<{ _id: string; _type: string; sizes?: { _key: string }[] }>("drafts.product-build-your-own");
  if (draft?.sizes?.some((s) => s._key === "stocking-stuffer")) {
    await client.patch("drafts.product-build-your-own").unset(['sizes[_key=="stocking-stuffer"]']).commit();
    console.log("Removed the Stocking stuffer size from Build Your Own Stash (draft).");
  }

  // 2. The ready-made Stocking Stuffer, with Vee's stocking stuffer photo.
  const id = "drafts.product-stocking-stuffer";
  if (!(await client.getDocument(id)) && !(await client.getDocument("product-stocking-stuffer"))) {
    const photo = await client.assets.upload("image", createReadStream("public/themes/stocking-stuffer-v2.webp"), { filename: "stocking-stuffer.webp" });
    const advent = await client.fetch<number | null>(`*[_type == "product" && slug.current == "christmas-advent-calendar"][0].sortOrder`);
    await client.create({
      _id: id,
      _type: "product",
      name: "Stocking Stuffer",
      slug: { _type: "slug", current: "stocking-stuffer" },
      summary: "Candy in Christmas colours, picked by Vee.",
      // Vee's wording, 2026-11-26.
      description:
        "Perfect for gift giving! Great for family, kids, friends, teachers and co-workers. A bag of candy in Christmas colours, already picked by Vee.",
      type: "mix",
      flavour: "surprise",
      accent: "red",
      sizes: [{ _key: "stocking", _type: "sizeVariant", label: "Christmas colours", price: 12, active: true }],
      photos: [{ _key: "photo1", _type: "image", asset: { _type: "reference", _ref: photo._id } }],
      stockStatus: "unknown",
      active: true,
      sortOrder: (advent ?? 0) + 1,
    });
    console.log("Created Stocking Stuffer (draft).");
  } else console.log("Stocking Stuffer already there.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

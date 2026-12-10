// Vee, 2026-12-09: New Year's is here, so the holiday shows "available now"
// instead of "coming soon". Saved as a Studio DRAFT (local preview only until
// published).
//   npx tsx --env-file=.env.local scripts/new-years-available-2026-12-09.ts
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

type Doc = { _id: string; _type: string } & Record<string, unknown>;

async function main() {
  const ids = await client.fetch<string[]>(`*[_type == "seasonalCollection" && slug.current == "new-years"]._id`);
  console.log("found:", ids);
  const base = ids.find((id) => !id.startsWith("drafts.")) ?? ids[0];
  if (!base) throw new Error("New Year's holiday not found.");
  const pubId = base.replace(/^drafts\./, "");
  const doc = (await client.getDocument<Doc>(`drafts.${pubId}`)) ?? (await client.getDocument<Doc>(pubId));
  if (!doc) throw new Error("New Year's holiday not found.");
  console.log("status was:", doc.status);
  await client.createOrReplace({ ...doc, _id: `drafts.${pubId}`, status: "available_now" });
  console.log(`saved drafts.${pubId} with status available_now`);
}

main();
// Also (Vee, 2026-12-09): New Year's moved before Halloween → sortOrder 5 on
// drafts.seasonal-new-years (Halloween is 10, Christmas stays first as the featured holiday).

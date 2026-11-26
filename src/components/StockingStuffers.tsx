import { SpecialCard } from "@/components/SpecialCard";
import type { Product } from "@/lib/types";

// Stocking Stuffer (Vee, 2026-11-26): a ready-made $12 bag in Christmas
// colours, picked by Vee. Its own Studio product, shown as a special on the
// Christmas page. Hidden when the product doesn't exist.
const SLUG = "stocking-stuffer";

export function StockingStufferSpecial({ products }: { products: Product[] }) {
  const product = products.find((p) => p.slug === SLUG);
  if (!product) return null;
  // "Black Friday deal" sticker while the sale runs (other bags show a sale price).
  const saleOn = products.some((p) => p.sizes.some((s) => s.wasPriceCents != null));
  return <SpecialCard product={product} deal={saleOn} />;
}

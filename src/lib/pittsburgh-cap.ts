import crest from "@/assets/pittsburgh-cap/crest.jpeg.asset.json";
import overview from "@/assets/pittsburgh-cap/overview.jpeg.asset.json";
import brim from "@/assets/pittsburgh-cap/brim.jpeg.asset.json";
import front from "@/assets/pittsburgh-cap/front.jpeg.asset.json";
import script from "@/assets/pittsburgh-cap/script.jpeg.asset.json";
import vents from "@/assets/pittsburgh-cap/vents.jpeg.asset.json";
import boco from "@/assets/pittsburgh-cap/boco.jpeg.asset.json";
export const PITTSBURGH_SKU = "GRYT-PGH-CAP-01";
export function publicCapProducts<T extends { sku: string }>(products: T[], requestedSku?: string) {
  return products.filter(
    (product) => product.sku === PITTSBURGH_SKU && (!requestedSku || requestedSku === product.sku),
  );
}
export const CAP_GALLERY = [
  {
    url: overview.url,
    alt: "The Pittsburgh GRYT Hat with gold brim edge, bear crest and Pittsburgh script",
  },
  { url: crest.url, alt: "Black-on-black bear crest with gold GRYT CLUB embroidery" },
  { url: brim.url, alt: "Single gold line along the black Pittsburgh Cap brim" },
  { url: front.url, alt: "Front of the Pittsburgh Cap with embroidered bear crest" },
  { url: script.url, alt: "Gold Pittsburgh script and laser-cut side vents" },
  { url: vents.url, alt: "Close-up of the Pittsburgh script and vented side panel" },
  { url: boco.url, alt: "White BOCO Gear logo on the black vented side panel" },
];
export function capStockLabel(remaining: number | null | undefined) {
  if (remaining === undefined || remaining === null) return "Availability could not be confirmed.";
  if (remaining === 0) return "All 75 are gone.";
  return remaining <= 10 ? `Only ${remaining} left` : `${remaining} of 75 left`;
}

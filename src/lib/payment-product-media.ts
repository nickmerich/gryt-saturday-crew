import founding from "@/assets/cap/cap-front.jpg.asset.json";
import pittsburgh from "@/assets/pittsburgh-cap/crest.jpeg.asset.json";

export function paymentProductMedia(sku: string) {
  if (sku === "GRYT-PGH-CAP-01")
    return {
      url: pittsburgh.url,
      alt: "Black Pittsburgh GRYT Hat with black bear crest, gold GRYT CLUB embroidery and gold brim edge",
      stripeName: "The Pittsburgh GRYT Hat",
    };
  if (sku === "GRYT-FM-CAP-01")
    return {
      url: founding.url,
      alt: "GRYT Founding Member Cap, front crest and blue brim trim",
      stripeName: "GRYT Club Running Hat (Founding Member Cap)",
    };
  return null;
}

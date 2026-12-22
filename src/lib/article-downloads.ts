import saturdayBackbonePdf from "@/assets/reports/saturday-is-the-backbone.pdf.asset.json";

export type ArticleDownload = { url: string; filename: string; note: string };

// Print versions of articles, keyed by article slug. The article page shows a
// download block only for slugs listed here.
export const ARTICLE_DOWNLOADS: Record<string, ArticleDownload> = {
  "saturday-is-the-backbone": {
    url: saturdayBackbonePdf.url,
    filename: "gryt-saturday-is-the-backbone.pdf",
    note: "The same piece as a 5-page PDF, with the Saturday checklist on its own page.",
  },
};

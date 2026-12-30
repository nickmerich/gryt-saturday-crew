/**
 * Shared nav and footer links point at homepage sections as "/#join".
 * On the homepage itself the old local nav used bare "#join" so a tap
 * scrolls in place and keeps any query string (for example UTM tags).
 * This keeps that behavior once the shared chrome is used on home too.
 */
export function chromeHref(pathname: string, href: string): string {
  if (pathname !== "/") return href;
  if (href === "/") return "#top";
  if (href.startsWith("/#")) return href.slice(1);
  return href;
}

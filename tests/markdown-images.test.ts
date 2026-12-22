import { describe, expect, it } from "bun:test";
import { renderMarkdown } from "../src/lib/markdown";

describe("article inline images", () => {
  it("renders a line holding only an image as a lazy figure, never a link", () => {
    const { html } = renderMarkdown('Before.\n\n![Crew "on" the <trail>](/podcasts/crew.jpg)\n\nSaturday crew.');
    expect(html).toContain(
      '<figure class="md-figure"><img src="/podcasts/crew.jpg" alt="Crew &quot;on&quot; the &lt;trail&gt;" loading="lazy" decoding="async" /></figure>',
    );
    expect(html).not.toContain("<a ");
    expect(html).toContain("<p>Saturday crew.</p>");
    expect(html).not.toContain("figcaption");
  });

  it("accepts https URLs", () => {
    const { html } = renderMarkdown("![Art](https://example.com/a.jpg)");
    expect(html).toContain('src="https://example.com/a.jpg"');
  });

  it.each(["javascript:alert(1)", "http://example.com/a.jpg", "//example.com/a.jpg", "data:image/png;base64,AAAA"])(
    "drops an image with the rejected URL %s",
    (url) => {
      const { html } = renderMarkdown(`Before.\n\n![Alt](${url})\n\nAfter.`);
      expect(html).not.toContain("<img");
      expect(html).not.toContain("<a ");
      expect(html).not.toContain("javascript:");
      expect(html).toBe("<p>Before.</p>\n<p>After.</p>");
    },
  );
});

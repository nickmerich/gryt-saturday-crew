/**
 * Tiny markdown renderer for the runner articles in src/content/articles.
 * Supports: ## / ### headings, paragraphs, - and 1. lists, pipe tables,
 * **bold**, *italic*, `code`, [links](url), and a line holding only
 * ![alt](url), which becomes a figure. Output is escaped HTML.
 */

export type Frontmatter = Record<string, string>;

export function parseFrontmatter(raw: string): { data: Frontmatter; body: string } {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: raw };
  const data: Frontmatter = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!kv) continue;
    let v = kv[2].replace(/\s+#.*$/, "").trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1).replace(/\\"/g, '"');
    }
    data[kv[1]] = v;
  }
  return { data, body: m[2] };
}

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function slugifyHeading(s: string) {
  return s
    .toLowerCase()
    .replace(/[*_`[\]()]/g, "")
    .replace(/&[a-z]+;/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function inline(src: string): string {
  // Pull out links first so their URLs are not touched by emphasis rules.
  const links: string[] = [];
  let s = src.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, text: string, href: string) => {
    const safe = /^(https?:\/\/|\/|#|mailto:)/i.test(href) ? href : "#";
    const external = /^https?:\/\//i.test(safe) && !/^https?:\/\/(www\.)?grytrunclub\.com/i.test(safe);
    const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : "";
    links.push(`<a href="${esc(safe)}"${attrs}>${emph(esc(text))}</a>`);
    return `\u0000${links.length - 1}\u0000`;
  });
  s = emph(esc(s));
  return s.replace(/\u0000(\d+)\u0000/g, (_m, i: string) => links[Number(i)]);
}

function emph(s: string) {
  return s
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g, "$1<em>$2</em>");
}

/**
 * A line that holds only ![alt](url). Returns the figure HTML, an empty string
 * when the URL is not https:// or root-relative (the image is dropped, never
 * turned into a link), or null when the line is not an image line.
 */
function imageLine(t: string): string | null {
  const m = t.match(/^!\[([^\]]*)\]\((\S*)\)$/);
  if (!m) return null;
  const url = m[2];
  if (!/^(https:\/\/|\/(?!\/))/i.test(url)) return "";
  return `<figure class="md-figure"><img src="${esc(url)}" alt="${esc(m[1])}" loading="lazy" decoding="async" /></figure>`;
}

function cells(row: string) {
  return row
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());
}

export type Heading = { id: string; text: string; level: 2 | 3 };

export type Faq = { q: string; a: string };

/** Inline markdown to plain text, for structured data. */
function plain(src: string): string {
  return src
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g, "$1$2")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Question and answer pairs from an article's FAQ section, used for FAQPage
 * JSON-LD so the structured data always matches the visible copy.
 *
 * Reads the last h2 that starts with "FAQs" or "Frequently Asked Questions"
 * and stops at the next h2. A question is a bold line ending in "?" or an h3
 * ending in "?". The answer is the single paragraph that follows it, so a
 * closing paragraph after the last answer is never swallowed.
 */
export function extractFaqs(md: string): Faq[] {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  let start = -1;
  for (let i = 0; i < lines.length; i++) {
    if (/^##\s+(FAQs?\b|Frequently Asked Questions)/i.test(lines[i].trim())) start = i;
  }
  if (start < 0) return [];

  const faqs: Faq[] = [];
  let i = start + 1;
  while (i < lines.length) {
    const t = lines[i].trim();
    if (/^#{1,2}\s/.test(t)) break;
    const bold = t.match(/^\*\*(.+\?)\*\*\s*(.*)$/);
    const h3 = bold ? null : t.match(/^#{3,4}\s+(.+\?)\s*$/);
    const rawQuestion = bold ? bold[1] : h3 ? h3[1] : "";
    if (!rawQuestion) {
      i++;
      continue;
    }
    const q = plain(rawQuestion);
    const parts: string[] = [];
    if (bold && bold[2]) parts.push(bold[2]);
    i++;
    while (i < lines.length && !parts.length && !lines[i].trim()) i++;
    while (i < lines.length) {
      const l = lines[i].trim();
      if (!l || /^#{1,4}\s/.test(l) || /^\*\*.+\?\*\*/.test(l)) break;
      parts.push(l);
      i++;
    }
    const a = plain(parts.join(" "));
    if (q && a) faqs.push({ q, a });
  }
  return faqs;
}

export function renderMarkdown(md: string): { html: string; headings: Heading[]; words: number } {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  const headings: Heading[] = [];
  const used = new Set<string>();
  let para: string[] = [];
  let i = 0;

  const flush = () => {
    if (para.length) out.push(`<p>${inline(para.join(" "))}</p>`);
    para = [];
  };

  while (i < lines.length) {
    const line = lines[i];
    const t = line.trim();

    if (!t) {
      flush();
      i++;
      continue;
    }

    // Before paragraphs and the inline link rule, so it never becomes a link.
    const figure = imageLine(t);
    if (figure !== null) {
      flush();
      if (figure) out.push(figure);
      i++;
      continue;
    }

    const h = t.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      flush();
      const level = h[1].length <= 2 ? 2 : 3;
      const text = h[2].replace(/\s*#+\s*$/, "");
      let id = slugifyHeading(text) || `section-${headings.length + 1}`;
      while (used.has(id)) id += "-2";
      used.add(id);
      headings.push({ id, text: text.replace(/\*\*/g, ""), level: level as 2 | 3 });
      out.push(`<h${level} id="${id}">${inline(text)}</h${level}>`);
      i++;
      continue;
    }

    if (/^\|.*\|$/.test(t) && i + 1 < lines.length && /^\|?\s*:?-{2,}/.test(lines[i + 1].trim())) {
      flush();
      const head = cells(t);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && /^\|.*\|$/.test(lines[i].trim())) {
        rows.push(cells(lines[i]));
        i++;
      }
      out.push(
        `<div class="md-table"><table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${rows
          .map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`)
          .join("")}</tbody></table></div>`,
      );
      continue;
    }

    const ul = t.match(/^[-*+]\s+(.*)$/);
    const ol = t.match(/^\d+[.)]\s+(.*)$/);
    if (ul || ol) {
      flush();
      const tag = ul ? "ul" : "ol";
      const re = ul ? /^[-*+]\s+(.*)$/ : /^\d+[.)]\s+(.*)$/;
      const items: string[] = [];
      while (i < lines.length) {
        const lt = lines[i].trim();
        const m = lt.match(re);
        if (m) {
          items.push(m[1]);
          i++;
        } else if (lt && /^\s{2,}/.test(lines[i]) && items.length) {
          items[items.length - 1] += " " + lt.replace(/^[-*+]\s+/, "");
          i++;
        } else break;
      }
      out.push(`<${tag}>${items.map((x) => `<li>${inline(x)}</li>`).join("")}</${tag}>`);
      continue;
    }

    if (t.startsWith(">")) {
      flush();
      const q: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        q.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      out.push(`<blockquote><p>${inline(q.join(" "))}</p></blockquote>`);
      continue;
    }

    if (/^(-{3,}|\*{3,})$/.test(t)) {
      flush();
      out.push("<hr />");
      i++;
      continue;
    }

    para.push(t);
    i++;
  }
  flush();

  const words = md.replace(/[#*|\-[\]()]/g, " ").split(/\s+/).filter(Boolean).length;
  return { html: out.join("\n"), headings, words };
}

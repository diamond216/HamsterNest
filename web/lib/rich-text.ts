const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const safeUrl = (raw: string): string | null => {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const u = new URL(trimmed);
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : null;
  } catch {
    return null;
  }
};

function sanitizeHtml(input: string): string {
  // Strip dangerous containers entirely first (including their inner content).
  let s = input.replace(/<\s*(script|style|iframe|object|embed|svg|math|form|input|textarea|button|select|meta|link|base)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, "");
  s = s.replace(/<\s*(script|style|iframe|object|embed|svg|math|form|input|textarea|button|select|meta|link|base)\b[^>]*\/?>/gi, "");

  // Allowlist safe tags and drop all attributes except safe href on <a> and callout class on <div>/<span>.
  const ALLOWED = new Set(["p", "br", "strong", "b", "em", "i", "u", "s", "del", "code", "pre", "blockquote", "ul", "ol", "li", "h3", "h4", "a", "div", "span"]);
  return s.replace(/<\/?([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>/g, (_m, rawTag: string, rawAttrs: string) => {
    const tag = rawTag.toLowerCase();
    const isClose = _m.startsWith("</");
    if (!ALLOWED.has(tag)) return "";
    if (isClose) return `</${tag}>`;
    if (tag === "br") return "<br>";
    if (tag === "a") {
      const hm = rawAttrs.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i);
      const url = hm ? safeUrl(hm[1] ?? hm[2] ?? hm[3] ?? "") : null;
      return url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">` : "<a>";
    }
    if (tag === "div" || tag === "span") {
      const cm = rawAttrs.match(/\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
      const cls = (cm ? (cm[1] ?? cm[2] ?? "") : "")
        .split(/\s+/)
        .filter((c) => c === "callout" || c === "callout__title")
        .join(" ");
      return cls ? `<${tag} class="${cls}">` : `<${tag}>`;
    }
    return `<${tag}>`;
  });
}

function inlineMd(raw: string): string {
  // Stash inline code spans and spoilers so formatting doesn't leak inside them.
  const stash: string[] = [];
  const put = (html: string) => `\u0000${stash.push(html) - 1}\u0000`;

  let s = esc(raw);
  // Inline `code`
  s = s.replace(/`([^`\n]+)`/g, (_m, code: string) => put(`<code>${code}</code>`));
  // Links [label](url)
  s = s.replace(/\[([^\]]+)\]\(((?:[^()\s]+|\([^()\s]*\))+)\)/g, (_m, label: string, url: string) => {
    const safe = safeUrl(url.replace(/&amp;/g, "&"));
    return safe ? put(`<a href="${esc(safe)}" target="_blank" rel="noopener noreferrer">${label}</a>`) : label;
  });
  // Spoilers ||text||
  s = s.replace(/\|\|([^|\n]+?)\|\|/g, (_m, text: string) =>
    put(`<button type="button" class="spoiler" aria-expanded="false">${text}</button>`)
  );
  // Bold, underline, italic, strikethrough
  s = s.replace(/\*\*([^*\n]+?)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/__([^_\n]+?)__/g, "<u>$1</u>");
  s = s.replace(/~~([^~\n]+?)~~/g, "<s>$1</s>");
  s = s.replace(/(^|[^*])\*([^*\n]+?)\*(?!\*)/g, "$1<em>$2</em>");

  return s.replace(/\u0000(\d+)\u0000/g, (_m, idx) => stash[Number(idx)] ?? "");
}

/**
 * Dependency-free rich description renderer supporting Discord-style Markdown
 * and a small allowlisted subset of safe HTML tags (no scripts, handlers,
 * iframes, inline styles, or javascript: URLs).
 */
export function renderRichText(input: string): string {
  const src = String(input ?? "").replace(/\r\n/g, "\n");
  if (!src.trim()) return "";

  const lines = src.split("\n");
  const out: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Blank line
    if (!line.trim()) {
      i++;
      continue;
    }

    // Fenced code block
    if (/^\s*```/.test(line)) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !/^\s*```/.test(lines[i])) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      out.push(`<pre><code>${esc(codeLines.join("\n"))}</code></pre>`);
      continue;
    }

    // Raw HTML block (callout or allowed safe HTML)
    if (/^\s*<[a-zA-Z!/]/.test(line)) {
      const htmlLines: string[] = [];
      while (i < lines.length && lines[i].trim() !== "") {
        htmlLines.push(lines[i]);
        i++;
      }
      const clean = sanitizeHtml(htmlLines.join("\n")).trim();
      if (clean) out.push(clean);
      continue;
    }

    // Headings (#, ##, ###)
    const hm = line.match(/^(#{1,4})\s+(.*)$/);
    if (hm) {
      const tag = hm[1].length >= 3 ? "h4" : "h3";
      out.push(`<${tag}>${inlineMd(hm[2].trim())}</${tag}>`);
      i++;
      continue;
    }

    // Blockquote (> ...)
    if (/^>\s?/.test(line)) {
      const qLines: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        qLines.push(lines[i].replace(/^>\s?/, ""));
        i++;
      }
      out.push(`<blockquote>${qLines.map((q) => `<p>${inlineMd(q)}</p>`).join("")}</blockquote>`);
      continue;
    }

    // Unordered list (- or *)
    if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
        items.push(`<li>${inlineMd(lines[i].replace(/^[-*]\s+/, ""))}</li>`);
        i++;
      }
      out.push(`<ul>${items.join("")}</ul>`);
      continue;
    }

    // Ordered list (1. ...)
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(`<li>${inlineMd(lines[i].replace(/^\d+\.\s+/, ""))}</li>`);
        i++;
      }
      out.push(`<ol>${items.join("")}</ol>`);
      continue;
    }

    // Paragraph (collapse contiguous plain lines)
    const pLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^\s*```/.test(lines[i]) &&
      !/^\s*<[a-zA-Z!/]/.test(lines[i]) &&
      !/^(#{1,4})\s+/.test(lines[i]) &&
      !/^>\s?/.test(lines[i]) &&
      !/^[-*]\s+/.test(lines[i]) &&
      !/^\d+\.\s+/.test(lines[i])
    ) {
      pLines.push(inlineMd(lines[i]));
      i++;
    }
    if (pLines.length) out.push(`<p>${pLines.join("<br>")}</p>`);
  }

  return out.join("\n");
}

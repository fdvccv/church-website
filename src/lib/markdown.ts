import { Marked } from "marked";

/**
 * Renders CMS markdown to HTML. Raw HTML in content is escaped (not rendered)
 * so a pasted <script> or <iframe> can never execute. External links open
 * safely in a new tab.
 */
const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const marked = new Marked({
  gfm: true,
  breaks: false,
  renderer: {
    html({ text }) {
      return escape(text);
    },
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens);
      const safe = /^(https?:|mailto:|tel:|\/|#)/i.test(href) ? href : "#";
      const external = /^https?:/i.test(safe);
      const t = title ? ` title="${escape(title)}"` : "";
      return `<a href="${escape(safe)}"${t}${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${text}${external ? '<span class="sr-only"> (se abre en una pestaña nueva)</span>' : ""}</a>`;
    },
  },
});

export function renderMarkdown(md: string): string {
  return marked.parse(md, { async: false }) as string;
}

export function stripMarkdown(md: string): string {
  return md.replace(/[#>*_`\[\]()-]/g, " ").replace(/\s+/g, " ").trim();
}

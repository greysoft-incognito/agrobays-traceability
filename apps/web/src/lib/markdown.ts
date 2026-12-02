import { Marked, type Tokens } from 'marked';

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Markdown as the API renders emails: raw HTML shows as text and a paragraph that is only a link becomes a button. */
const markdown = new Marked({
  gfm: true,
  renderer: {
    html: ({ text }) => escape(text),
    paragraph(this: { parser: { parseInline: (tokens: Tokens.Generic[]) => string } }, token) {
      const [only] = token.tokens;

      if (token.tokens.length === 1 && only?.type === 'link') {
        return `<p class="md-button">${this.parser.parseInline(token.tokens)}</p>\n`;
      }

      return `<p>${this.parser.parseInline(token.tokens)}</p>\n`;
    },
  },
});

export function renderMarkdown(body: string): string {
  return markdown.parse(body, { async: false });
}

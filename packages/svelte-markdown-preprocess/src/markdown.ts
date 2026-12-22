/* eslint-disable unicorn/no-this-outside-of-class */
import fmUntyped, { FrontMatterOptions, FrontMatterResult } from 'front-matter';
import { Marked, MarkedExtension, Token, Tokens } from 'marked';
import { emojify } from 'node-emoji';
import { createAttributes, createSlugger, escapeHtml, escapeSvelteCode, escapeSvelteText } from './utility.js';

const fm = fmUntyped as unknown as <T>(file: string, options?: FrontMatterOptions) => FrontMatterResult<T>;

const ALERT_VARIANTS = ['note', 'tip', 'important', 'warning', 'caution', 'info', 'success', 'danger'] as const;
const GFM_ALERT_REGEX = new RegExp(String.raw`^\[!(?<variant>${ALERT_VARIANTS.join('|')})\]\s*?\n*`, 'i');
const ADMONITION_REGEX = new RegExp(
  String.raw`^:::(?<variant>${ALERT_VARIANTS.join('|')})(?:[ \t]+(?<title>[^\n]+?))?[ \t]*\n(?<body>[\s\S]*?)\n:::[ \t]*(?:\n|$)`,
);

const renderAlert = (
  parser: { parse: (tokens: Token[]) => string },
  variant: string,
  title: string | undefined,
  tokens: Token[],
) => `<Markdown.Alert${createAttributes({ variant, title })}>${parser.parse(tokens)}</Markdown.Alert>\n`;

// Marked reads a dotted tag as text, so a component like `<Markdown.Image />` needs its own rule.
const SVELTE_COMPONENT_REGEX = /^<[A-Z]\w*\.\w+\b[^>]*\/>/;
const SVELTE_COMPONENT_BLOCK_REGEX = new RegExp(String.raw`${SVELTE_COMPONENT_REGEX.source}[ \t]*\n?`);

const COMPONENT_IMAGE_REGEX = /^<Markdown\.Image\b/;

const isImage = (token: Token) =>
  token.type === 'image' || (token.type === 'html' && COMPONENT_IMAGE_REGEX.test(token.text));

const hasImage = (token: Token): boolean =>
  isImage(token) || ('tokens' in token && !!token.tokens?.some((child) => hasImage(child)));

const isBlank = (token: Token) => token.type === 'text' && !token.text.trim();

const splitImages = (tokens: Token[]) => {
  const groups: Token[][] = [];
  let prose: Token[] = [];
  for (const token of tokens) {
    if (!hasImage(token)) {
      prose.push(token);
      continue;
    }

    groups.push(prose, [token]);
    prose = [];
  }
  groups.push(prose);

  return groups.filter((group) => group.some((token) => !isBlank(token)));
};

const normalizeText = (text: string) => escapeHtml(emojify(text));

export const markedSvelte = (): MarkedExtension => {
  const slugger = createSlugger();

  return {
    gfm: true,

    hooks: {
      preprocess(markdown) {
        slugger.reset();
        return markdown;
      },
    },

    walkTokens(token) {
      if (token.type !== 'blockquote') {
        return;
      }

      // parse github admonitions as alerts
      const blockquote = token as Tokens.Blockquote;
      const match = GFM_ALERT_REGEX.exec(blockquote.text);
      if (!match?.groups) {
        return;
      }

      Object.assign(blockquote, { type: 'alert', variant: match.groups.variant.toLowerCase() });

      const firstChild = blockquote.tokens?.[0] as Tokens.Paragraph | undefined;
      if (!firstChild) {
        return;
      }

      if (firstChild.raw?.replace(GFM_ALERT_REGEX, '').trim()) {
        const innerFirst = firstChild.tokens?.[0] as Tokens.Text | undefined;
        if (innerFirst) {
          innerFirst.raw = innerFirst.raw.replace(GFM_ALERT_REGEX, '');
          innerFirst.text = innerFirst.text.replace(GFM_ALERT_REGEX, '');
        }
        if (firstChild.tokens?.[1]?.type === 'br') {
          firstChild.tokens.splice(1, 1);
        }
      } else {
        blockquote.tokens?.shift();
      }
    },

    tokenizer: {
      code(src) {
        if (src.startsWith(' '.repeat(4))) {
          return false;
        }
      },

      html(src) {
        const match = SVELTE_COMPONENT_BLOCK_REGEX.exec(src);
        return match ? { type: 'html', raw: match[0], text: `${match[0].trim()}\n`, pre: false, block: true } : false;
      },

      tag(src) {
        const match = SVELTE_COMPONENT_REGEX.exec(src);
        return match
          ? { type: 'html', raw: match[0], text: match[0], inLink: false, inRawBlock: false, block: false }
          : false;
      },
    },

    extensions: [
      {
        name: 'alert',
        level: 'block',
        start(src) {
          return /^:::/m.exec(src)?.index;
        },
        tokenizer(src) {
          const match = ADMONITION_REGEX.exec(src);
          if (!match?.groups) {
            return;
          }

          const { variant, title, body } = match.groups;

          return {
            type: 'alert',
            raw: match[0],
            variant: variant.toLowerCase(),
            title,
            tokens: this.lexer.blockTokens(body, []),
          };
        },
        renderer(token) {
          type AlertToken = Tokens.Generic & {
            type: 'alert';
            variant: string;
            title?: string;
            tokens: Token[];
          };
          const { variant, title, tokens } = token as unknown as AlertToken;
          return renderAlert(this.parser, variant, title, tokens);
        },
      },
    ],

    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens);
        const id = slugger.slug(inlineToText(tokens));
        switch (depth) {
          case 1:
          case 2:
          case 3:
          case 4:
          case 5:
          case 6: {
            return `<Markdown.Heading${createAttributes({ id, level: depth })}>${text}</Markdown.Heading>\n`;
          }
        }

        return `<Markdown.Paragraph>${text}</Markdown.Paragraph>\n`;
      },

      list({ items, ordered, start }) {
        let output = `<Markdown.List${createAttributes({ ordered, start: start === 1 ? undefined : start })}>\n`;
        for (const item of items) {
          const content = this.parser.parse(item.tokens);
          output += `<Markdown.ListItem${createAttributes({ task: item.task || undefined, checked: item.checked })}>${content}</Markdown.ListItem>\n`;
        }
        output += `</Markdown.List>\n`;

        return output;
      },

      blockquote({ tokens }) {
        const children = this.parser.parse(tokens);
        return `<Markdown.BlockQuote>${children}</Markdown.BlockQuote>\n`;
      },

      paragraph({ tokens }) {
        const children = this.parser.parseInline(tokens);

        // pass through svelte syntax unchanged
        if (
          children.startsWith('{#') ||
          children.startsWith('{/') ||
          children.startsWith('{:') ||
          children.startsWith('{@')
        ) {
          return children;
        }

        // `Markdown.Image` renders a block level <figure>, which is invalid inside a <p>
        return splitImages(tokens)
          .map((group) => {
            const content = this.parser.parseInline(group);
            return hasImage(group[0]) ? content : `<Markdown.Paragraph>${content}</Markdown.Paragraph>\n`;
          })
          .join('');
      },

      text(token) {
        if (token.type === 'text') {
          return token.tokens ? this.parser.parseInline(token.tokens) : normalizeText(token.text);
        }

        return escapeSvelteText(token.text);
      },

      image({ href, text: alt, title }) {
        return `<Markdown.Image${createAttributes({ src: href, alt, title })}/>\n`;
      },

      space() {
        return `<Markdown.Space />\n`;
      },

      table({ header, rows }) {
        // table
        let output = `<Markdown.Table>\n`;

        // header
        output += `<Markdown.TableHeader>\n`;
        for (const cell of header) {
          const content = this.parser.parseInline(cell.tokens);
          output += `<Markdown.TableHeading>${content}</Markdown.TableHeading>\n`;
        }
        output += `</Markdown.TableHeader>\n`;

        // body
        output += `<Markdown.TableBody>\n`;
        for (const row of rows) {
          output += `<Markdown.TableRow>\n`;
          for (const cell of row) {
            const content = this.parser.parseInline(cell.tokens);
            output += `<Markdown.TableCell>${content}</Markdown.TableCell>\n`;
          }
          output += `</Markdown.TableRow>\n`;
        }
        output += `</Markdown.TableBody>\n`;

        output += `</Markdown.Table>\n`;

        return output;
      },

      code({ text, lang }) {
        const escaped = escapeSvelteCode(text);
        return `<Markdown.Code lang="${lang}" code={\`${escaped}\`} multiline />\n`;
      },

      hr() {
        return `<Markdown.LineBreak />\n`;
      },

      link({ href, title, text: raw, tokens }) {
        const attributes = createAttributes({ href, title });
        if (raw === href) {
          return `<Markdown.Link${attributes} />`;
        }

        const text = this.parser.parseInline(tokens);
        return `<Markdown.Link${attributes}>${text}</Markdown.Link>`;
      },

      codespan({ text }) {
        return `<Markdown.Code code={\`${escapeSvelteCode(text)}\`} />`;
      },
    },
  };
};

/**
Render markdown to plain text
*/
export const markedText = (markdown: string): string => {
  const md = new Marked().use(markedSvelte());
  const { body } = fm<{ body: string }>(markdown);

  return (
    md
      .lexer(body)
      .map((token) => blockToText(token))
      .join(' ')
      // strip html/jsx tags, keeping their inner text
      .replaceAll(/<[^>]*>/g, ' ')
      .replaceAll(/\s+/g, ' ')
      .trim()
  );
};

const blockToText = (token: Token): string => {
  switch (token.type) {
    case 'html': {
      // remove script blocks
      return /^\s*<script[\s>]/i.test(token.text) ? '' : token.text;
    }

    case 'alert': {
      return ((token as Tokens.Generic).tokens ?? []).map((child) => blockToText(child)).join(' ');
    }
    case 'heading':
    case 'paragraph': {
      return inlineToText(token.tokens ?? []);
    }
    default: {
      return '';
    }
  }
};

export const inlineToText = (tokens: Token[]): string =>
  tokens
    .map((token) => {
      if ('tokens' in token && token.tokens) {
        return inlineToText(token.tokens);
      }

      if ('text' in token) {
        return emojify(token.text);
      }

      return '';
    })
    .join('');

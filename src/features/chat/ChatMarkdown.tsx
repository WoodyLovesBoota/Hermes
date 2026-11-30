import type { ReactNode } from 'react';
import styles from './ChatMarkdown.module.scss';

/**
 * Minimal markdown for Charlos replies — the same text Telegram renders.
 * Supports paragraphs, line breaks, `-`/`*`/`•` and `1.` lists, `#` headings
 * (as bold lines), **bold**, *italic*, `code` and [links](url) / bare URLs.
 * Builds React nodes only (no innerHTML), so model output can't inject markup.
 */

const INLINE = /(\*\*[^*\n]+\*\*|`[^`\n]+`|\[[^\]\n]+\]\(https?:\/\/[^)\s]+\)|https?:\/\/[^\s<>()]+|(?<![*\w])\*[^*\n]+\*(?![*\w])|(?<![_\w])_[^_\n]+_(?![_\w]))/g;

function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const match of text.matchAll(INLINE)) {
    const token = match[0];
    const start = match.index ?? 0;
    if (start > last) out.push(text.slice(last, start));
    const key = `${keyBase}-${i++}`;
    if (token.startsWith('**')) {
      out.push(<strong key={key}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith('`')) {
      out.push(<code key={key} className={styles.code}>{token.slice(1, -1)}</code>);
    } else if (token.startsWith('[')) {
      const [, label, href] = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token) ?? [];
      out.push(
        <a key={key} className={styles.link} href={href} target="_blank" rel="noreferrer">
          {label}
        </a>,
      );
    } else if (token.startsWith('http')) {
      const href = token.replace(/[.,!?]+$/, '');
      out.push(
        <a key={key} className={styles.link} href={href} target="_blank" rel="noreferrer">
          {href}
        </a>,
      );
      if (href.length < token.length) out.push(token.slice(href.length));
    } else {
      out.push(<em key={key}>{token.slice(1, -1)}</em>);
    }
    last = start + token.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function withBreaks(lines: string[], keyBase: string): ReactNode[] {
  return lines.flatMap((line, i) => [
    ...(i > 0 ? [<br key={`${keyBase}-br${i}`} />] : []),
    ...inline(line, `${keyBase}-${i}`),
  ]);
}

const BULLET = /^\s*[-*•]\s+/;
const NUMBERED = /^\s*\d+[.)]\s+/;
const HEADING = /^\s*#{1,6}\s+/;

export function ChatMarkdown({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  let para: string[] = [];

  const flush = () => {
    if (para.length) {
      const key = `p${blocks.length}`;
      blocks.push(<p key={key} className={styles.p}>{withBreaks(para, key)}</p>);
      para = [];
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) {
      flush();
      continue;
    }
    if (HEADING.test(line)) {
      flush();
      const key = `h${blocks.length}`;
      blocks.push(<p key={key} className={styles.heading}>{inline(line.replace(HEADING, ''), key)}</p>);
      continue;
    }
    const listRe = BULLET.test(line) ? BULLET : NUMBERED.test(line) ? NUMBERED : null;
    if (listRe) {
      flush();
      const items: string[] = [];
      while (i < lines.length && listRe.test(lines[i])) {
        items.push(lines[i].replace(listRe, ''));
        i++;
      }
      i--;
      const key = `l${blocks.length}`;
      const children = items.map((item, j) => <li key={`${key}-${j}`}>{inline(item, `${key}-${j}`)}</li>);
      blocks.push(
        listRe === BULLET ? (
          <ul key={key} className={styles.list}>{children}</ul>
        ) : (
          <ol key={key} className={styles.list}>{children}</ol>
        ),
      );
      continue;
    }
    para.push(line);
  }
  flush();

  return <div className={styles.md}>{blocks}</div>;
}

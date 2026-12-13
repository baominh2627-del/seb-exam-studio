import { Fragment, useEffect, useMemo, useState, type ReactNode } from 'react';
import katex from 'katex';
import { getSebClient } from '../../utils/sebClient';

interface RichContentProps {
  text: string;
  imageAsset?: string;
  className?: string;
  imageClassName?: string;
}

type BlockNode =
  | { type: 'code'; lang: string; content: string }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'paragraph'; content: string };

function isTableSeparator(line: string): boolean {
  const t = line.trim();
  if (!t.includes('|')) return false;
  const cells = t
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
  return cells.length >= 2 && cells.every((c) => /^:?-{2,}:?$/.test(c));
}

function splitTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
}

function parseBlocks(raw: string): BlockNode[] {
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  const blocks: BlockNode[] = [];
  let paraBuffer: string[] = [];

  const flushPara = () => {
    const joined = paraBuffer.join('\n').trim();
    if (joined) blocks.push({ type: 'paragraph', content: joined });
    paraBuffer = [];
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block ```...```
    const fenceMatch = line.trim().match(/^```(\w*)\s*$/);
    if (fenceMatch) {
      flushPara();
      const lang = fenceMatch[1] || '';
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++; // skip closing ```
      blocks.push({ type: 'code', lang, content: codeLines.join('\n') });
      continue;
    }

    // Markdown table
    if (
      line.includes('|') &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      flushPara();
      const headers = splitTableRow(line);
      i += 2; // skip header + separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes('|') && !lines[i].trim().startsWith('```')) {
        rows.push(splitTableRow(lines[i]));
        i++;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    if (line.trim() === '') {
      flushPara();
      i++;
      continue;
    }

    paraBuffer.push(line);
    i++;
  }

  flushPara();
  return blocks;
}

function renderInlineFormatting(text: string, keyPrefix: string): ReactNode[] {
  // Priority order: $$block-math$$, $inline-math$, <u>...</u>, `code`, **bold**, *italic*
  const tokenRe =
    /(\$\$[\s\S]+?\$\$|\$(?:\\.|[^$\n])+?\$|<u>[\s\S]+?<\/u>|`[^`\n]+`|\*\*[^*\n]+?\*\*|\*[^*\n]+?\*)/g;

  const nodes: ReactNode[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let seq = 0;

  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > lastIdx) {
      nodes.push(
        <span key={`${keyPrefix}-t-${seq++}`} className="whitespace-pre-wrap">
          {text.slice(lastIdx, match.index)}
        </span>
      );
    }

    const tok = match[0];
    const k = `${keyPrefix}-m-${seq++}`;

    if (tok.startsWith('$$') && tok.endsWith('$$')) {
      const html = katex.renderToString(tok.slice(2, -2).trim(), {
        displayMode: true,
        throwOnError: false,
        strict: false,
      });
      nodes.push(
        <div key={k} className="my-2 overflow-x-auto" dangerouslySetInnerHTML={{ __html: html }} />
      );
    } else if (tok.startsWith('$') && tok.endsWith('$')) {
      const html = katex.renderToString(tok.slice(1, -1), {
        displayMode: false,
        throwOnError: false,
        strict: false,
      });
      nodes.push(<span key={k} dangerouslySetInnerHTML={{ __html: html }} />);
    } else if (tok.startsWith('<u>') && tok.endsWith('</u>')) {
      const inner = tok.slice(3, -4);
      nodes.push(
        <span
          key={k}
          className="underline decoration-[#1f2937] decoration-[1.5px] underline-offset-2 font-semibold"
        >
          {renderInlineFormatting(inner, `${k}-u`)}
        </span>
      );
    } else if (tok.startsWith('`') && tok.endsWith('`')) {
      nodes.push(
        <code
          key={k}
          className="px-1.5 py-[1px] rounded bg-white/85 border border-[#cbd5e1]/80 font-mono text-[0.91em] text-[#0f172a]"
        >
          {tok.slice(1, -1)}
        </code>
      );
    } else if (tok.startsWith('**') && tok.endsWith('**')) {
      nodes.push(
        <strong key={k} className="font-semibold text-[#111827]">
          {renderInlineFormatting(tok.slice(2, -2), `${k}-b`)}
        </strong>
      );
    } else if (tok.startsWith('*') && tok.endsWith('*')) {
      nodes.push(
        <em key={k} className="italic">
          {renderInlineFormatting(tok.slice(1, -1), `${k}-i`)}
        </em>
      );
    } else {
      nodes.push(<Fragment key={k}>{tok}</Fragment>);
    }

    lastIdx = match.index + tok.length;
  }

  if (lastIdx < text.length) {
    nodes.push(
      <span key={`${keyPrefix}-e-${seq++}`} className="whitespace-pre-wrap">
        {text.slice(lastIdx)}
      </span>
    );
  }

  return nodes;
}

export function RichContent({
  text,
  imageAsset,
  className = '',
  imageClassName = 'mt-3 max-h-[300px] rounded-md border border-[#d1d5db] bg-white object-contain',
}: RichContentProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!imageAsset) {
      setImageUrl(null);
      return;
    }
    if (imageAsset.startsWith('data:image/')) {
      setImageUrl(imageAsset);
      return;
    }
    getSebClient()
      .getImageAssetDataUrl(imageAsset)
      .then((url) => {
        if (active) setImageUrl(url);
      })
      .catch(() => {
        if (active) setImageUrl(null);
      });
    return () => {
      active = false;
    };
  }, [imageAsset]);

  const blocks = useMemo(() => parseBlocks(text || ''), [text]);

  return (
    <div className={className}>
      {blocks.length === 1 && blocks[0].type === 'paragraph' ? (
        <div>{renderInlineFormatting(blocks[0].content, 'p0')}</div>
      ) : (
        <div className="space-y-2.5">
          {blocks.map((blk, bIdx) => {
            if (blk.type === 'code') {
              return (
                <pre
                  key={`b-${bIdx}`}
                  className="rounded-md border border-[#cbd5e1] bg-white px-3.5 py-2.5 font-mono text-[13px] leading-relaxed text-[#0f172a] overflow-x-auto"
                >
                  <code>{blk.content}</code>
                </pre>
              );
            }
            if (blk.type === 'table') {
              return (
                <div key={`b-${bIdx}`} className="overflow-x-auto">
                  <table className="min-w-[260px] border-collapse rounded-md overflow-hidden border border-[#cbd5e1] bg-white text-[13.5px]">
                    <thead>
                      <tr className="bg-[#f1f5f9] border-b border-[#cbd5e1]">
                        {blk.headers.map((h, hIdx) => (
                          <th
                            key={hIdx}
                            className="px-3 py-1.5 text-left font-semibold text-[#1e293b] border-r last:border-r-0 border-[#e2e8f0]"
                          >
                            {renderInlineFormatting(h, `th-${bIdx}-${hIdx}`)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e2e8f0]">
                      {blk.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="even:bg-[#f8fafc]">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className="px-3 py-1.5 text-[#1f2937] border-r last:border-r-0 border-[#e2e8f0]"
                            >
                              {renderInlineFormatting(cell, `td-${bIdx}-${rIdx}-${cIdx}`)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            }
            return (
              <div key={`b-${bIdx}`}>
                {renderInlineFormatting(blk.content, `p-${bIdx}`)}
              </div>
            );
          })}
        </div>
      )}

      {imageUrl && <img src={imageUrl} alt="Hình minh họa câu hỏi" className={imageClassName} />}
    </div>
  );
}

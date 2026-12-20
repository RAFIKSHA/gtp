"use client";

import React from "react";
import { Lightbulb } from "lucide-react";
import type { TopicDiagram } from "@/types/question";

interface NotesRendererProps {
  markdown: string;
  diagrams?: TopicDiagram[];
}

/**
 * Renders inline formatting safely using React elements (no dangerouslySetInnerHTML):
 * - **bold**
 * - `inline code / formulas`
 * - Highlights standalone logic symbols cleanly
 */
function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Match **bold**, *italic*, or `code`
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(
        <strong key={`${keyPrefix}-b-${idx++}`} className="font-semibold text-[var(--text-primary)]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(
        <code
          key={`${keyPrefix}-c-${idx++}`}
          className="px-1.5 py-0.5 rounded-md text-[0.9em] font-mono bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-[#8B16F7] dark:text-[#C42BEE]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      nodes.push(
        <em key={`${keyPrefix}-i-${idx++}`} className="italic text-[var(--text-primary)]">
          {token.slice(1, -1)}
        </em>
      );
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.startsWith("|")) return false;
  const cells = trimmed
    .split("|")
    .slice(1, -1)
    .map((c) => c.trim());
  return cells.length > 0 && cells.every((c) => /^:?-{2,}:?$/.test(c));
}

function parseTableRow(line: string): string[] {
  const trimmed = line.trim();
  const stripped = trimmed.startsWith("|") ? trimmed.slice(1) : trimmed;
  const clean = stripped.endsWith("|") ? stripped.slice(0, -1) : stripped;
  return clean.split("|").map((c) => c.trim());
}

function hasLogicSymbols(cell: string): boolean {
  return /[∧∨¬→↔⊕≡∀∃⊆∈ⁿ²]/.test(cell) || cell === "T" || cell === "F";
}

export default function NotesRenderer({ markdown, diagrams = [] }: NotesRendererProps) {
  if (!markdown || !markdown.trim()) {
    return (
      <p className="text-sm text-[var(--text-muted)] italic">
        Notes content is not available for this topic yet.
      </p>
    );
  }

  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let diagramInjected = false;

  const renderDiagramsBlock = (key: string) => {
    if (!diagrams || diagrams.length === 0) return null;
    return (
      <div key={key} className="my-6 space-y-4">
        {diagrams.map((diag, dIdx) => (
          <figure
            key={`${key}-${dIdx}`}
            className="rounded-2xl border border-[var(--border-subtle)] bg-white p-4 md:p-6 shadow-sm overflow-hidden"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={diag.url}
              alt={diag.alt || diag.caption || "Topic diagram"}
              className="w-full max-w-3xl mx-auto h-auto object-contain"
              loading="lazy"
            />
            {diag.caption && (
              <figcaption className="mt-3 text-center text-xs text-slate-600 font-medium">
                {diag.caption}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
    );
  };

  while (i < lines.length) {
    const raw = lines[i];
    const line = raw.trim();

    if (!line) {
      i++;
      continue;
    }

    // Headings
    if (line.startsWith("### ")) {
      blocks.push(
        <h3
          key={`h3-${i}`}
          className="text-base md:text-lg font-bold text-[var(--text-primary)] mt-6 mb-2"
        >
          {renderInline(line.slice(4), `h3-${i}`)}
        </h3>
      );
      i++;
      continue;
    }

    if (line.startsWith("## ")) {
      const headingText = line.slice(3);
      blocks.push(
        <h2
          key={`h2-${i}`}
          className="text-lg md:text-xl font-bold text-[#4A78B8] dark:text-[#C42BEE] mt-7 mb-3 pb-1.5 border-b border-[var(--border-subtle)]"
        >
          {renderInline(headingText, `h2-${i}`)}
        </h2>
      );

      // Inject Topic 1 diagram right under "## Types of propositions"
      if (
        !diagramInjected &&
        diagrams.length > 0 &&
        headingText.toLowerCase().includes("types of propositions")
      ) {
        blocks.push(renderDiagramsBlock(`diag-inline-${i}`));
        diagramInjected = true;
      }
      i++;
      continue;
    }

    if (line.startsWith("# ")) {
      blocks.push(
        <h1
          key={`h1-${i}`}
          className="text-xl md:text-2xl font-extrabold text-[var(--text-primary)] mt-4 mb-3"
        >
          {renderInline(line.slice(2), `h1-${i}`)}
        </h1>
      );
      i++;
      continue;
    }

    // Blockquote / GATE Tip Callout
    if (line.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      blocks.push(
        <div
          key={`bq-${i}`}
          className="my-5 p-4 md:p-5 rounded-2xl bg-[#8B16F7]/8 border border-[#8B16F7]/25 flex items-start gap-3"
        >
          <Lightbulb className="w-5 h-5 text-[#8B16F7] shrink-0 mt-0.5" />
          <div className="text-sm leading-relaxed text-[var(--text-primary)] space-y-1.5">
            {quoteLines.map((ql, qIdx) => (
              <p key={qIdx}>{renderInline(ql, `bq-${i}-${qIdx}`)}</p>
            ))}
          </div>
        </div>
      );
      continue;
    }

    // Markdown Table (including Truth Tables)
    if (
      line.startsWith("|") &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const headers = parseTableRow(lines[i]);
      i += 2; // Skip header + separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(parseTableRow(lines[i]));
        i++;
      }

      blocks.push(
        <div
          key={`tbl-${i}`}
          className="my-5 overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm"
        >
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-[#8B16F7]/10 border-b border-[var(--border-subtle)]">
                {headers.map((head, hIdx) => (
                  <th
                    key={hIdx}
                    className={`py-3 px-4 font-bold text-xs md:text-sm text-[var(--text-primary)] whitespace-nowrap ${
                      hasLogicSymbols(head) ? "font-mono text-center" : ""
                    }`}
                  >
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {rows.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  className={
                    rIdx % 2 === 1
                      ? "bg-[var(--bg-primary)]/45 hover:bg-[#8B16F7]/5 transition-colors"
                      : "hover:bg-[#8B16F7]/5 transition-colors"
                  }
                >
                  {row.map((cell, cIdx) => {
                    const isTF = cell === "T" || cell === "F";
                    return (
                      <td
                        key={cIdx}
                        className={`py-2.5 px-4 text-xs md:text-sm ${
                          isTF
                            ? cell === "T"
                              ? "font-mono font-bold text-center text-emerald-600 dark:text-emerald-400"
                              : "font-mono font-bold text-center text-rose-600 dark:text-rose-400"
                            : hasLogicSymbols(cell)
                            ? "font-mono text-[var(--text-primary)] whitespace-nowrap"
                            : cIdx === 0
                            ? "font-semibold text-[var(--text-primary)]"
                            : "text-[var(--text-secondary)]"
                        }`}
                      >
                        {renderInline(cell, `tbl-${i}-${rIdx}-${cIdx}`)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Bullet List
    if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-3 space-y-2 pl-5 list-disc marker:text-[#8B16F7]">
          {items.map((item, idx) => (
            <li
              key={idx}
              className="text-sm leading-relaxed text-[var(--text-secondary)]"
            >
              {renderInline(item, `ul-${i}-${idx}`)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Numbered List
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="my-3 space-y-2.5 pl-5 list-decimal marker:font-semibold marker:text-[#8B16F7]">
          {items.map((item, idx) => (
            <li
              key={idx}
              className="text-sm leading-relaxed text-[var(--text-secondary)]"
            >
              {renderInline(item, `ol-${i}-${idx}`)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Regular Paragraph
    blocks.push(
      <p
        key={`p-${i}`}
        className="text-sm md:text-[15px] leading-relaxed text-[var(--text-secondary)] my-3"
      >
        {renderInline(line, `p-${i}`)}
      </p>
    );

    // Inject Topic 3 diagram cleanly right before "## Solved examples"
    if (
      !diagramInjected &&
      diagrams.length > 0 &&
      i + 1 < lines.length &&
      lines.slice(i + 1).some((l) => l.trim().toLowerCase().includes("## solved examples"))
    ) {
      const nextNonEmpty = lines.slice(i + 1).find((l) => l.trim() !== "");
      if (nextNonEmpty && nextNonEmpty.trim().toLowerCase().includes("## solved examples")) {
        blocks.push(renderDiagramsBlock(`diag-before-solved-${i}`));
        diagramInjected = true;
      }
    }

    i++;
  }

  // Fallback: render any diagrams that were not placed inline
  if (!diagramInjected && diagrams.length > 0) {
    blocks.push(renderDiagramsBlock("diag-end"));
  }

  return <div className="space-y-1">{blocks}</div>;
}

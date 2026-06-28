"use client";

import type { ReactNode } from "react";

function formatLine(text: string, prefix = ""): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={`${prefix}b${i}`}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

function sentenceBreaks(text: string): string[] {
  const parts: string[] = [];
  let current = "";
  for (let i = 0; i < text.length; i++) {
    current += text[i];
    if (text[i] === "." && (i + 1 >= text.length || text[i + 1] === " ")) {
      parts.push(current);
      current = "";
    }
  }
  if (current) parts.push(current);
  return parts;
}

export function formatGrammar(text: string, detail = false): ReactNode {
  const lines = text.split("\n");
  if (!detail) {
    return lines.map((line, i) => (
      <span key={i}>
        {i > 0 && <br />}
        {formatLine(line, `l${i}`)}
      </span>
    ));
  }

  const parts: ReactNode[] = [];
  for (let li = 0; li < lines.length; li++) {
    if (li > 0) parts.push(<br key={`nl-${li}`} />);
    const sentences = sentenceBreaks(lines[li]);
    sentences.forEach((s, si) => {
      if (si > 0) parts.push(<br key={`s-${li}-${si}`} />, <br key={`sb-${li}-${si}`} />);
      parts.push(...formatLine(s, `l${li}s${si}`));
    });
  }
  return parts;
}

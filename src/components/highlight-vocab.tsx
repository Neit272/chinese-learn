"use client";

import type { ReactNode } from "react";

export function highlightVocab(text: string, vocab: string): ReactNode[] {
  if (!vocab) return [text];
  const parts = text.split(new RegExp(`(${vocab.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "g"));
  return parts.map((part, i) => {
    if (part === vocab) {
      return (
        <strong key={i} style={{ color: "var(--mantine-color-pink-6)" }}>
          {part}
        </strong>
      );
    }
    return part;
  });
}

"use client";

import React from "react";

interface SealStampProps {
  text: string;
  size?: number;
}

export function SealStamp({ text, size = 26 }: SealStampProps) {
  if (!text) return null;

  const char = text.charAt(0);

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        backgroundColor: "var(--mantine-color-pink-6)",
        color: "white",
        fontWeight: 700,
        fontSize: `${size * 0.58}px`,
        fontFamily: '"STSong", "Songti SC", "SimSun", "Baidu Songti", serif',
        borderRadius: "4px 2px 5px 3px",
        boxShadow: "0 1px 3px rgba(230, 73, 128, 0.15)",
        userSelect: "none",
        border: "1px solid rgba(255, 255, 255, 0.15)",
        transform: "rotate(-2deg)",
      }}
    >
      {char}
    </div>
  );
}

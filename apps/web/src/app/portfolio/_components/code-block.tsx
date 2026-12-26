"use client";

import React, { useState } from "react";
import { Highlight, type PrismTheme } from "prism-react-renderer";
import { Check, Copy } from "lucide-react";

/**
 * Warm editorial dark syntax theme — harmonized with our paper & ink palette
 * (#1b1a18 background, warm cream ink, soft forest-teal, muted amber, dusty rose).
 */
const editorialDarkTheme: PrismTheme = {
  plain: {
    color: "#ebe6dc",
    backgroundColor: "#1b1a18",
  },
  styles: [
    {
      types: ["comment", "prolog", "doctype", "cdata"],
      style: { color: "#8c8478", fontStyle: "italic" },
    },
    {
      types: ["punctuation"],
      style: { color: "#a8a095" },
    },
    {
      types: ["property", "tag", "boolean", "number", "constant", "symbol", "deleted"],
      style: { color: "#e5a34e" },
    },
    {
      types: ["selector", "attr-name", "string", "char", "builtin", "inserted"],
      style: { color: "#76cfb8" },
    },
    {
      types: ["operator", "entity", "url"],
      style: { color: "#d6cec2" },
    },
    {
      types: ["atrule", "attr-value", "keyword"],
      style: { color: "#e6a496" },
    },
    {
      types: ["function", "class-name"],
      style: { color: "#f3cb8f" },
    },
    {
      types: ["regex", "important", "variable"],
      style: { color: "#8bc9df" },
    },
  ],
};

function normalizeLanguage(lang?: string): string {
  const clean = (lang || "").toLowerCase().trim();
  if (!clean) return "tsx";
  const map: Record<string, string> = {
    ts: "typescript",
    tsx: "tsx",
    js: "javascript",
    jsx: "jsx",
    sh: "bash",
    shell: "bash",
    zsh: "bash",
    yml: "yaml",
    kt: "kotlin",
  };
  return map[clean] || clean;
}

export function CodeBlock({
  code,
  language,
  showCopy = true,
  className = "",
}: {
  code: string;
  language?: string;
  showCopy?: boolean;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const trimmed = code.replace(/\n$/, "");

  const handleCopy = () => {
    navigator.clipboard.writeText(trimmed);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className={`relative group ${className}`}>
      {showCopy && (
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy code"
          title="Copy code"
          className="cursor-pointer absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/10 hover:bg-white/20 text-[#ebe6dc] text-[10px] portfolio-mono opacity-80 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-[#76cfb8]" />
              <span className="text-[#76cfb8]">Copied</span>
            </>
          ) : (
            <Copy className="w-3 h-3" />
          )}
        </button>
      )}
      <Highlight
        theme={editorialDarkTheme}
        code={trimmed}
        language={normalizeLanguage(language)}
      >
        {({ className: hlClass, style, tokens, getLineProps, getTokenProps }) => (
          <pre
            className={`${hlClass} p-4 sm:p-5 portfolio-mono text-[12px] leading-[1.65] overflow-x-auto h-full`}
            style={{ ...style, margin: 0 }}
          >
            <code className="block min-w-max">
              {tokens.map((line, i) => (
                <div key={i} {...getLineProps({ line })}>
                  {line.map((token, key) => (
                    <span key={key} {...getTokenProps({ token })} />
                  ))}
                </div>
              ))}
            </code>
          </pre>
        )}
      </Highlight>
    </div>
  );
}

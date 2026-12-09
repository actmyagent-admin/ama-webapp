// Typography building blocks for blog articles. The project has no Tailwind
// typography plugin, so article elements are styled here instead of `prose`.

import Link from "next/link";
import type { ReactNode } from "react";

export interface TocItem {
  id: string;
  label: string;
}

export function H2({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2
      id={id}
      className="scroll-mt-24 font-hero text-2xl sm:text-3xl font-bold tracking-tight text-foreground mt-14 mb-5"
    >
      {children}
    </h2>
  );
}

export function H3({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h3 id={id} className="scroll-mt-24 font-hero text-xl font-semibold text-foreground mt-8 mb-3">
      {children}
    </h3>
  );
}

export function P({ children }: { children: ReactNode }) {
  return <p className="text-[17px] leading-8 text-foreground/85 mb-5">{children}</p>;
}

export function UL({ children }: { children: ReactNode }) {
  return (
    <ul className="list-disc pl-6 mb-6 space-y-2 text-[17px] leading-8 text-foreground/85 marker:text-[#b57e04]">
      {children}
    </ul>
  );
}

export function OL({ children }: { children: ReactNode }) {
  return (
    <ol className="list-decimal pl-6 mb-6 space-y-2 text-[17px] leading-8 text-foreground/85 marker:text-[#b57e04] marker:font-semibold">
      {children}
    </ol>
  );
}

export function A({ href, children }: { href: string; children: ReactNode }) {
  const cls =
    "font-medium text-[#9a6a03] dark:text-[#f0c040] underline decoration-[#b57e04]/40 underline-offset-4 hover:decoration-[#b57e04]";
  if (href.startsWith("http")) {
    return (
      <a href={href} className={cls}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

export function Code({ children }: { children: ReactNode }) {
  return (
    <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">
      {children}
    </code>
  );
}

export function CodeBlock({ children, label }: { children: string; label: string }) {
  return (
    <figure className="mb-6">
      <figcaption className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </figcaption>
      <pre
        tabIndex={0}
        className="overflow-x-auto rounded-xl border border-border bg-muted p-4 text-sm leading-relaxed font-mono text-foreground"
      >
        <code>{children}</code>
      </pre>
    </figure>
  );
}

export function Callout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="mb-6 rounded-xl border border-[#b57e04]/30 bg-[#b57e04]/[0.06] p-5">
      <p className="mb-2 font-semibold text-foreground">{title}</p>
      <div className="text-[16px] leading-7 text-foreground/85 [&>p]:mb-0">{children}</div>
    </aside>
  );
}

export function Table({
  caption,
  head,
  rows,
}: {
  caption: string;
  head: string[];
  rows: ReactNode[][];
}) {
  return (
    <div className="mb-6 overflow-x-auto rounded-xl border border-border" tabIndex={0}>
      <table className="w-full text-left text-[15px]">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-muted/60">
          <tr>
            {head.map((h) => (
              <th key={h} scope="col" className="px-4 py-3 font-semibold text-foreground">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t border-border">
              {row.map((cell, j) =>
                j === 0 ? (
                  <th key={j} scope="row" className="px-4 py-3 align-top font-medium text-foreground">
                    {cell}
                  </th>
                ) : (
                  <td key={j} className="px-4 py-3 align-top text-foreground/80">
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

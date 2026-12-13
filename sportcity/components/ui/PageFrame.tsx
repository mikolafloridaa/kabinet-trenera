import type { ReactNode } from "react";

/** Рамка сторінки: відступ і великий заголовок. */
export default function PageFrame({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <main className="p-6">
      <h1 className="text-2xl font-semibold">{title}</h1>
      {children}
    </main>
  );
}

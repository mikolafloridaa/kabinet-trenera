import type { ReactNode } from "react";

/** Вузька колонка кабінету на весь екран телефона. */
export default function Shell({ children }: { children: ReactNode }) {
  return <main className="mx-auto min-h-full max-w-md px-4 py-6 pb-20">{children}</main>;
}

import type { ReactNode } from "react";

/** Коротке повідомлення зверху: «Збережено», «Клієнта видалено». */
export default function Banner({ children }: { children: ReactNode }) {
  return <p className="mt-3 rounded-2xl bg-soft px-4 py-3 text-sm font-medium text-brand-2">{children}</p>;
}

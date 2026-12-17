import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  title: string;
  children?: ReactNode;
  /** Вузька колонка посередині. Без цього — на всю ширину, як раніше. */
  narrow?: boolean;
  /** Посилання «← Назад» над заголовком. */
  backHref?: string;
};

/** Рамка сторінки: відступ і великий заголовок. */
export default function PageFrame({ title, children, narrow = false, backHref }: Props) {
  return (
    <main className={`p-page text-body text-ink ${narrow ? "mx-auto w-full max-w-xl" : ""}`.trim()}>
      {backHref ? (
        <Link href={backHref} className="mb-6 inline-flex items-center gap-2 py-2 text-ink">
          <span aria-hidden="true">←</span> Назад
        </Link>
      ) : null}
      <h1 className="text-title font-extrabold">{title}</h1>
      {children}
    </main>
  );
}

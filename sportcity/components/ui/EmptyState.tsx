import type { ReactNode } from "react";

/** Порожня полиця: напис і, якщо треба, кнопка дії. */
export default function EmptyState({ message, action }: { message: string; action?: ReactNode }) {
  return (
    <div className="mt-6 rounded-2xl border border-dashed border-line bg-card p-6 text-center">
      <p className="text-muted">{message}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

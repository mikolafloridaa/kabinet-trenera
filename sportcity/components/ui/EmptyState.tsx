import type { ReactNode } from "react";

/** Порожня полиця: напис і, якщо треба, кнопка дії. */
export default function EmptyState({ message, action }: { message: string; action?: ReactNode }) {
  return (
    <div className="mt-6 rounded-card border border-dashed border-line bg-card p-card text-center">
      <p className="text-body text-muted">{message}</p>
      {action ? <div className="mt-gap">{action}</div> : null}
    </div>
  );
}

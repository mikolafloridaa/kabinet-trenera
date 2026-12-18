import type { ReactNode } from "react";

/** Квадратна кнопка зі стрілкою чи хрестиком. */
export function Icon({
  children,
  onClick,
  disabled,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      className="h-9 w-9 rounded-xl border border-line bg-white text-lg leading-none disabled:opacity-30"
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

/** Маленька кнопка в рядку вправи. */
export function SmallIcon({
  label,
  onClick,
  disabled,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      className="h-6 w-7 rounded-lg border border-line bg-white text-sm leading-none disabled:opacity-30"
      disabled={disabled}
      onClick={onClick}
    >
      {label}
    </button>
  );
}

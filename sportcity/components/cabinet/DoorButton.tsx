import type { ReactNode } from "react";

/** Двері клієнта: велика кнопка, що відкриває свій розділ. */
export default function DoorButton({
  open,
  controls,
  onClick,
  children,
}: {
  open: boolean;
  controls: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={controls}
      className={
        open
          ? "rounded-2xl bg-brand px-3 py-3.5 font-semibold text-white"
          : "rounded-2xl border border-line bg-white px-3 py-3.5 font-semibold"
      }
      onClick={onClick}
    >
      {children}
    </button>
  );
}

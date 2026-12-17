import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement>;

/** Синя кнопка на всю ширину, як «Зберегти». Відступ зверху — через className. */
export function PrimaryButton({ className = "", ...props }: Props) {
  return (
    <button
      {...props}
      className={`w-full rounded-button bg-brand py-3.5 text-body font-semibold text-white active:bg-brand-2 ${className}`.trim()}
    />
  );
}

/** Світла кнопка з обводкою. */
export function OutlineButton({ className = "", ...props }: Props) {
  return (
    <button
      {...props}
      className={`rounded-button border border-line bg-card px-4 py-3 text-body font-semibold text-ink ${className}`.trim()}
    />
  );
}

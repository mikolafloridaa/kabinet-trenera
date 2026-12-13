import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement>;

/** Зелена кнопка на всю ширину, як «Зберегти». Відступ зверху — через className. */
export function PrimaryButton({ className = "", ...props }: Props) {
  return (
    <button
      {...props}
      className={`w-full rounded-2xl bg-brand py-3.5 font-semibold text-white ${className}`.trim()}
    />
  );
}

/** Біла кнопка з обводкою. */
export function OutlineButton({ className = "", ...props }: Props) {
  return (
    <button
      {...props}
      className={`rounded-2xl border border-line bg-white px-4 py-3 font-semibold ${className}`.trim()}
    />
  );
}

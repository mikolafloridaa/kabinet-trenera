import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement>;

const primaryClass =
  "w-full rounded-button bg-brand py-3.5 text-body font-semibold text-white active:bg-brand-2";

/** Синя кнопка на всю ширину, як «Зберегти». Відступ зверху — через className. */
export function PrimaryButton({ className = "", ...props }: Props) {
  return (
    <button
      {...props}
      className={`${primaryClass} ${className}`.trim()}
    />
  );
}

/** Посилання, яке виглядає як синя кнопка: веде на іншу сторінку. */
export function PrimaryLink({ className = "", ...props }: ComponentProps<typeof Link>) {
  return <Link {...props} className={`block text-center ${primaryClass} ${className}`.trim()} />;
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

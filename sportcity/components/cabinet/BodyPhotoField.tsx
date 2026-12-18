import type { RefObject } from "react";
import type { T } from "@/lib/cabinet";

/** Вибір фото тіла для запису. */
export default function BodyPhotoField({
  t,
  file,
  inputRef,
  onFile,
}: {
  t: T;
  file: File | null;
  inputRef: RefObject<HTMLInputElement | null>;
  onFile: (file: File | null) => void;
}) {
  return (
    <label className="block cursor-pointer rounded-2xl text-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand">
      <span className="text-muted">{t.bodyPhoto}</span>
      {/* Свій напис замість «Choose File» браузера — текст тренера українською. */}
      <span className="mt-1 flex items-center gap-3">
        <span className="shrink-0 rounded-2xl border border-line bg-white px-4 py-2.5 font-semibold">
          {t.choosePhoto}
        </span>
        <span className="min-w-0 truncate text-muted">{file ? file.name : t.noPhoto}</span>
      </span>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => onFile(e.target.files?.[0] ?? null)}
      />
    </label>
  );
}

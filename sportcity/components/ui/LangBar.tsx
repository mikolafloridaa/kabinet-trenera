import { LANG_LABEL } from "@/lib/i18n";
import { LANGS, type Lang } from "@/lib/trainer";

/** Вибір мови екрана. */
export default function LangBar({ lang, onLang }: { lang: Lang; onLang: (l: Lang) => void }) {
  return (
    <select
      className="w-full rounded-2xl border border-line bg-white px-3 py-2 font-semibold"
      value={lang}
      onChange={(e) => onLang(e.target.value as Lang)}
    >
      {LANGS.map((l) => (
        <option key={l} value={l}>
          {LANG_LABEL[l]}
        </option>
      ))}
    </select>
  );
}

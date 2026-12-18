import Image from "next/image";
import { diffText, visitLine, type T } from "@/lib/cabinet";
import { formatDay } from "@/lib/dates";
import type { Lang } from "@/lib/types";
import { visitDiff, type VisitRow } from "@/lib/visits";

/** Історія записів: фото, дата, числа, зміна з минулого разу і «Змінити». */
export default function VisitHistory({
  t,
  lang,
  rows,
  photoUrls,
  onEdit,
}: {
  t: T;
  lang: Lang;
  rows: VisitRow[];
  photoUrls: Map<string, string>;
  onEdit: (date: string) => void;
}) {
  return (
    <>
      <h3 className="mt-5 font-semibold">
        {t.history}
        {rows.length ? <span className="font-normal text-muted"> · {rows.length}</span> : null}
      </h3>
      {rows.length ? (
        <ul
          aria-label={t.history}
          className="mt-2 max-h-56 divide-y divide-line overflow-y-auto rounded-xl border border-line px-3"
        >
          {rows.map((row, i) => (
            <li key={row.date} className="flex items-center justify-between gap-3 py-2.5">
              {photoUrls.get(row.date) ? (
                <a href={photoUrls.get(row.date)} target="_blank" rel="noreferrer" className="shrink-0">
                  <Image
                    src={photoUrls.get(row.date)!}
                    alt={`${t.photoAlt}: ${formatDay(row.date, lang)}`}
                    width={48}
                    height={48}
                    unoptimized
                    className="h-12 w-12 rounded-lg object-cover"
                  />
                </a>
              ) : null}
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-semibold">{formatDay(row.date, lang)}</p>
                <p>{visitLine(t, row)}</p>
                <p className="text-muted">
                  {rows[i + 1] ? diffText(t, visitDiff(rows[i + 1], row)) : t.startShort}
                </p>
              </div>
              <button
                className="shrink-0 rounded-2xl border border-line bg-white px-3 py-2 text-sm font-semibold"
                onClick={() => onEdit(row.date)}
              >
                {t.editVisit}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-muted">{t.noVisits}</p>
      )}
    </>
  );
}

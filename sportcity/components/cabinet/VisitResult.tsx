import { FIELD } from "@/components/cabinet/fieldClass";
import { pickResultRange, shortDay, signed, type T } from "@/lib/cabinet";
import { MEASURES } from "@/lib/types";
import { visitDiff, type VisitRow } from "@/lib/visits";

/** «Результат»: дві збережені дати і різниця між ними. */
export default function VisitResult({
  t,
  rows,
  fromPick,
  toPick,
  onFrom,
  onTo,
}: {
  t: T;
  rows: VisitRow[];
  fromPick: string | null;
  toPick: string | null;
  onFrom: (date: string) => void;
  onTo: (date: string) => void;
}) {
  if (!rows.length) return null;
  const { fromDate, toDate, early, late, earlyRow, lateRow } = pickResultRange(rows, fromPick, toPick);

  return (
    <section aria-label={t.resultTitle} className="mt-5 rounded-xl bg-paper p-3">
      <h3 className="font-semibold">{t.resultTitle}</h3>
      {rows.length === 1 ? (
        <p className="mt-1 text-sm">{t.startNote}</p>
      ) : (
        <>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <label className="block text-sm">
              <span className="text-muted">{t.fromDate}</span>
              <select className={FIELD} value={fromDate} onChange={(e) => onFrom(e.target.value)}>
                {rows.map((r) => (
                  <option key={r.date} value={r.date}>
                    {shortDay(r.date)}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="text-muted">{t.toDate}</span>
              <select className={FIELD} value={toDate} onChange={(e) => onTo(e.target.value)}>
                {rows.map((r) => (
                  <option key={r.date} value={r.date}>
                    {shortDay(r.date)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {early === late || !earlyRow || !lateRow ? (
            <p className="mt-2 text-sm text-muted">{t.sameDates}</p>
          ) : (
            <ResultLines t={t} from={earlyRow} to={lateRow} />
          )}
        </>
      )}
    </section>
  );
}

/** Результат між двома датами: було → стало і різниця. */
function ResultLines({ t, from, to }: { t: T; from: VisitRow; to: VisitRow }) {
  const d = visitDiff(from, to);
  const line = (label: string, a: number, b: number, delta: number, unit: string) => (
    <li key={label} className="flex justify-between gap-2">
      <span>{label}</span>
      <span>
        {a} → {b} {unit}{" "}
        <span className="font-semibold">({delta === 0 ? t.noChange : `${signed(delta)} ${unit}`})</span>
      </span>
    </li>
  );
  return (
    <ul aria-label={t.resultTitle} className="mt-2 space-y-1 text-sm">
      {d.kg != null ? line(t.weight, from.kg!, to.kg!, d.kg, t.kg) : null}
      {MEASURES.filter((key) => d.sizes[key] != null).map((key) =>
        line(t.measures[key], from.sizes[key]!, to.sizes[key]!, d.sizes[key]!, t.cm),
      )}
    </ul>
  );
}

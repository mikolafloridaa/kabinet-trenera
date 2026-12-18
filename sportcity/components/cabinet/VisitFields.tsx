import type { RefObject } from "react";
import { FIELD, FIELD_BASE } from "@/components/cabinet/fieldClass";
import type { T } from "@/lib/cabinet";
import { MEASURES, type MeasureKey } from "@/lib/types";
import type { VisitForm } from "@/lib/visits";

/** Поля запису: дата, вага і п’ять розмірів. */
export default function VisitFields({
  t,
  today,
  form,
  weightBad,
  weightRef,
  onDate,
  onForm,
}: {
  t: T;
  today: string;
  form: VisitForm;
  weightBad: boolean;
  weightRef: RefObject<HTMLInputElement | null>;
  onDate: (date: string) => void;
  onForm: (form: VisitForm) => void;
}) {
  return (
    <>
      <label className="block text-sm">
        <span className="text-muted">{t.dateLabel}</span>
        <input type="date" className={FIELD} max={today} value={form.date} onChange={(e) => onDate(e.target.value)} />
      </label>
      <label className="block text-sm">
        <span className="text-muted">
          {t.weight}, {t.kg}
        </span>
        <input
          ref={weightRef}
          className={
            weightBad ? `${FIELD_BASE} border-warn ring-1 ring-warn focus:outline-none focus:ring-2` : FIELD
          }
          aria-invalid={weightBad}
          inputMode="decimal"
          value={form.kg}
          onChange={(e) => onForm({ ...form, kg: e.target.value })}
        />
      </label>
      {MEASURES.map((key: MeasureKey) => (
        <label key={key} className="block text-sm">
          <span className="text-muted">
            {t.measures[key]}, {t.cm}
          </span>
          <input
            className={FIELD}
            inputMode="decimal"
            value={form.sizes[key]}
            onChange={(e) => onForm({ ...form, sizes: { ...form.sizes, [key]: e.target.value } })}
          />
        </label>
      ))}
    </>
  );
}

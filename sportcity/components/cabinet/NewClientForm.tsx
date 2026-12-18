import { PrimaryButton } from "@/components/ui/Buttons";
import type { T } from "@/lib/cabinet";
import { toIso } from "@/lib/dates";
import { GOAL_IDS, MEASURES, type GoalId } from "@/lib/types";
import type { VisitForm } from "@/lib/visits";

/** Анкета «Додати клієнта» завжди відкрита. Стан анкети тримає TrainerApp. */
export default function NewClientForm({
  t,
  name,
  goal,
  visit,
  error,
  onName,
  onGoal,
  onVisit,
  onSubmit,
}: {
  t: T;
  name: string;
  goal: GoalId;
  visit: VisitForm;
  error: string;
  onName: (name: string) => void;
  onGoal: (goal: GoalId) => void;
  onVisit: (visit: VisitForm) => void;
  onSubmit: () => void;
}) {
  return (
    <section aria-labelledby="add-client" className="mt-6">
      <h2 id="add-client" className="text-xl font-bold">
        {t.addClient}
      </h2>
      {/* noValidate: замість підказки браузера — наш зрозумілий текст помилки. */}
      <form
        noValidate
        className="mt-3 rounded-2xl border border-line bg-white p-4"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <p className="text-sm text-muted">{t.anketaHint}</p>
        <label className="mt-3 block text-sm font-medium">
          {t.name}
          <input
            className="mt-1 w-full rounded-2xl border border-line bg-white px-3.5 py-3 font-normal"
            value={name}
            onChange={(e) => onName(e.target.value)}
          />
        </label>
        <p className="mt-3 text-sm font-medium">{t.goal}</p>
        <div className="mt-2 grid gap-2">
          {GOAL_IDS.map((g) => (
            <button
              key={g}
              type="button"
              className={
                goal === g
                  ? "rounded-2xl border border-brand bg-soft py-3 font-semibold text-brand-2"
                  : "rounded-2xl border border-line bg-white py-3 font-semibold"
              }
              onClick={() => onGoal(g)}
            >
              {t.goals[g]}
            </button>
          ))}
        </div>
        <label className="mt-3 block text-sm">
          <span className="text-muted">{t.dateLabel}</span>
          <input
            type="date"
            className="mt-1 w-full rounded-2xl border border-line bg-white px-3.5 py-3"
            max={toIso(new Date())}
            value={visit.date}
            onChange={(e) => onVisit({ ...visit, date: e.target.value })}
          />
        </label>
        <label className="mt-2 block text-sm">
          <span className="text-muted">
            {t.weight}, {t.kg}
          </span>
          <input
            className="mt-1 w-full rounded-2xl border border-line bg-white px-3.5 py-3"
            inputMode="decimal"
            value={visit.kg}
            onChange={(e) => onVisit({ ...visit, kg: e.target.value })}
          />
        </label>
        {MEASURES.map((key) => (
          <label key={key} className="mt-2 block text-sm">
            <span className="text-muted">
              {t.measures[key]}, {t.cm}
            </span>
            <input
              className="mt-1 w-full rounded-2xl border border-line bg-white px-3.5 py-3"
              inputMode="decimal"
              value={visit.sizes[key]}
              onChange={(e) => onVisit({ ...visit, sizes: { ...visit.sizes, [key]: e.target.value } })}
            />
          </label>
        ))}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-warn">
            {error}
          </p>
        ) : null}
        <PrimaryButton className="mt-4" type="submit">
          {t.save}
        </PrimaryButton>
      </form>
    </section>
  );
}

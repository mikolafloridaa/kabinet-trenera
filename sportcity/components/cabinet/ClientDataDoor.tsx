import WeightSizes from "@/components/cabinet/WeightSizes";
import type { T } from "@/lib/cabinet";
import { GOAL_IDS, type Client, type GoalId, type Lang } from "@/lib/types";
import type { Sizes } from "@/lib/visits";

/** Перші двері: ціль клієнта, вага і розміри. */
export default function ClientDataDoor({
  t,
  client,
  lang,
  onGoal,
  onSaveVisit,
}: {
  t: T;
  client: Client;
  lang: Lang;
  onGoal: (goal: GoalId) => void;
  onSaveVisit: (date: string, kg: number, sizes: Sizes) => void;
}) {
  return (
    <div id="door-data">
      <div className="mt-4 rounded-2xl border border-line bg-white p-4">
        <p className="text-sm font-medium">{t.goal}</p>
        <p className="mt-1 text-sm text-muted">{t.anketaHint}</p>
        <select
          className="w-full rounded-2xl border border-line bg-white px-3.5 py-3 mt-2"
          value={client.goal}
          onChange={(e) => onGoal(e.target.value as GoalId)}
        >
          {GOAL_IDS.map((g) => (
            <option key={g} value={g}>
              {t.goals[g]}
            </option>
          ))}
        </select>
      </div>

      <WeightSizes key={client.num} client={client} lang={lang} onSave={onSaveVisit} />
    </div>
  );
}

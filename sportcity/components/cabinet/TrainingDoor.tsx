import DayPlan from "@/components/cabinet/DayPlan";
import { OutlineButton } from "@/components/ui/Buttons";
import type { T } from "@/lib/cabinet";
import type { GroupPlan } from "@/lib/trainer";

/** Другі двері: тиждень, день і план тренування на цей день. */
export default function TrainingDoor({
  t,
  week,
  trainDate,
  groups,
  onShiftWeek,
  onPickDay,
  onChangeSession,
  onFlash,
}: {
  t: T;
  week: string[];
  trainDate: string;
  groups: GroupPlan[];
  onShiftWeek: (days: number) => void;
  onPickDay: (iso: string) => void;
  onChangeSession: (groups: GroupPlan[]) => void;
  onFlash: (text: string) => void;
}) {
  return (
    <section id="door-training" aria-label={t.training} className="mt-4">
      <p className="text-sm text-muted">{t.planHint}</p>
      <div className="mt-3 flex gap-2">
        <OutlineButton className="flex-1" onClick={() => onShiftWeek(-7)}>
          ←
        </OutlineButton>
        <OutlineButton className="flex-1" onClick={() => onShiftWeek(7)}>
          →
        </OutlineButton>
      </div>
      <div className="-mx-1 mt-3 flex gap-2 overflow-x-auto pb-2">
        {week.map((iso, i) => (
          <button
            key={iso}
            className={
              iso === trainDate
                ? "shrink-0 rounded-2xl bg-brand px-3 py-2 text-left text-sm font-semibold text-white"
                : "shrink-0 rounded-2xl border border-line bg-white px-3 py-2 text-left text-sm font-semibold"
            }
            onClick={() => onPickDay(iso)}
          >
            <span className="block">{t.days[i]}</span>
            <span className="block text-xs opacity-80">
              {iso.slice(8)}.{iso.slice(5, 7)}
            </span>
          </button>
        ))}
      </div>
      <DayPlan t={t} groups={groups} onChange={onChangeSession} onFlash={onFlash} />
    </section>
  );
}

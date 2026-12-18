"use client";

import { useState } from "react";
import BlockCard from "@/components/cabinet/BlockCard";
import { OutlineButton } from "@/components/ui/Buttons";
import { moveItem, type T } from "@/lib/cabinet";
import { MUSCLES_OF } from "@/lib/catalog";
import { uid } from "@/lib/ids";
import type { GroupPlan, MuscleId } from "@/lib/types";

/** Блоки м’язів усередині однієї групи. */
export default function GroupBlocks({
  t,
  plan,
  onUpdate,
  onFlash,
}: {
  t: T;
  plan: GroupPlan;
  onUpdate: (g: GroupPlan) => void;
  onFlash: (s: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const options = MUSCLES_OF[plan.group];

  function addMuscle(muscle: MuscleId) {
    onUpdate({
      ...plan,
      blocks: [...plan.blocks, { id: uid("b"), muscle, exercises: [] }],
    });
    setOpen(false);
    onFlash(t.blockAdded);
  }

  return (
    <div className="mt-3">
      <OutlineButton className="w-full" onClick={() => setOpen((v) => !v)}>
        {t.addMuscle}
      </OutlineButton>
      {open ? (
        <div className="mt-2 grid gap-2">
          {options.map((m) => (
            <button key={m} className="rounded-2xl border border-line bg-white py-3 font-semibold capitalize" onClick={() => addMuscle(m)}>
              {t.muscles[m]}
            </button>
          ))}
        </div>
      ) : null}
      {plan.blocks.length === 0 ? (
        <p className="mt-3 text-sm text-muted">{t.emptyGroup}</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {plan.blocks.map((b, i) => (
            <li key={b.id}>
              <BlockCard
                t={t}
                block={b}
                onUpdate={(next) =>
                  onUpdate({
                    ...plan,
                    blocks: plan.blocks.map((x) => (x.id === next.id ? next : x)),
                  })
                }
                onRemove={() =>
                  onUpdate({ ...plan, blocks: plan.blocks.filter((x) => x.id !== b.id) })
                }
                onMove={(dir) => {
                  const next = moveItem(plan.blocks, i, dir);
                  if (next) onUpdate({ ...plan, blocks: next });
                }}
                canUp={i > 0}
                canDown={i < plan.blocks.length - 1}
                onFlash={onFlash}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

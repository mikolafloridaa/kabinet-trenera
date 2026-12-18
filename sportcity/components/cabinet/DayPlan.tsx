"use client";

import { useState } from "react";
import GroupBlocks from "@/components/cabinet/GroupBlocks";
import MusclePic from "@/components/MusclePic";
import { PrimaryButton } from "@/components/ui/Buttons";
import { Icon } from "@/components/ui/IconButtons";
import { countDone, moveItem, type T } from "@/lib/cabinet";
import { uid } from "@/lib/ids";
import { GROUPS, type GroupPlan, type MuscleGroup } from "@/lib/types";

/** План дня: групи м’язів, підсумок «виконано» і порожній стан. */
export default function DayPlan({
  t,
  groups,
  onChange,
  onFlash,
}: {
  t: T;
  groups: GroupPlan[];
  onChange: (g: GroupPlan[]) => void;
  onFlash: (s: string) => void;
}) {
  const [pickG, setPickG] = useState(false);

  function addGroup(group: MuscleGroup) {
    onChange([...groups, { id: uid("g"), group, blocks: [] }]);
    setPickG(false);
    onFlash(t.blockAdded);
  }

  const { done: doneN, total } = countDone(groups);

  function moveG(i: number, dir: -1 | 1) {
    const next = moveItem(groups, i, dir);
    if (next) onChange(next);
  }

  return (
    <div className="mt-4">
      <PrimaryButton onClick={() => setPickG((v) => !v)}>{t.addGroup}</PrimaryButton>
      {pickG ? (
        <div className="mt-3 grid grid-cols-2 gap-2">
          {GROUPS.map((g) => (
            <button
              key={g}
              className="flex items-center gap-2 rounded-2xl border border-line bg-white p-2 text-left font-semibold"
              onClick={() => addGroup(g)}
            >
              <MusclePic group={g} />
              {t.groups[g]}
            </button>
          ))}
        </div>
      ) : null}
      {total > 0 ? (
        <p className="mt-3 text-sm font-semibold">
          {t.doneCount}: {doneN} / {total}
        </p>
      ) : null}
      {groups.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-line bg-white p-5 text-center">
          <p className="font-medium">{t.emptyPlan}</p>
          <p className="mt-1 text-sm text-muted">{t.emptyHint}</p>
          <PrimaryButton className="mt-4" onClick={() => setPickG(true)}>
            {t.addGroup}
          </PrimaryButton>
        </div>
      ) : (
        <ul className="mt-4 space-y-4">
          {groups.map((g, i) => (
            <li key={g.id} className="rounded-2xl border border-line bg-white p-4">
              <div className="flex items-start gap-3">
                <MusclePic group={g.group} />
                <h3 className="flex-1 text-lg font-semibold capitalize">{t.groups[g.group]}</h3>
                <Icon disabled={i === 0} onClick={() => moveG(i, -1)}>
                  ↑
                </Icon>
                <Icon disabled={i === groups.length - 1} onClick={() => moveG(i, 1)}>
                  ↓
                </Icon>
                <Icon onClick={() => onChange(groups.filter((x) => x.id !== g.id))}>×</Icon>
              </div>
              <GroupBlocks
                t={t}
                plan={g}
                onUpdate={(next) => onChange(groups.map((x) => (x.id === next.id ? next : x)))}
                onFlash={onFlash}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

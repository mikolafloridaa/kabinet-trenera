// Каталог вправ: м’язи кожної групи, вправи і їх малюнки.

import type { MuscleGroup, MuscleId } from "./types";

export const MUSCLES_OF: Record<MuscleGroup, MuscleId[]> = {
  руки: ["biceps", "triceps"],
  ноги: ["quads", "hams", "calves"],
  спина: ["upper_back", "lower_back"],
  груди: ["upper_chest", "lower_chest"],
  плечі: ["front_delt", "mid_delt", "rear_delt"],
  прес: ["upper_abs", "lower_abs", "obliques"],
  тренажери: ["cardio"],
};

export const CATALOG: { id: string; muscle: MuscleId; num: number }[] = [
  { id: "v-ruky-01", muscle: "biceps", num: 101 },
  { id: "v-ruky-02", muscle: "biceps", num: 102 },
  { id: "v-bicep-03", muscle: "biceps", num: 103 },
  { id: "v-ruky-05", muscle: "biceps", num: 104 },
  { id: "v-bicep-05", muscle: "biceps", num: 105 },
  { id: "v-ruky-03", muscle: "triceps", num: 111 },
  { id: "v-ruky-04", muscle: "triceps", num: 112 },
  { id: "v-tri-03", muscle: "triceps", num: 113 },
  { id: "v-tri-04", muscle: "triceps", num: 114 },
  { id: "v-tri-05", muscle: "triceps", num: 115 },
  { id: "v-nohy-01", muscle: "quads", num: 121 },
  { id: "v-nohy-02", muscle: "quads", num: 122 },
  { id: "v-nohy-03", muscle: "quads", num: 123 },
  { id: "v-leg-04", muscle: "quads", num: 124 },
  { id: "v-leg-05", muscle: "quads", num: 125 },
  { id: "v-leg-06", muscle: "quads", num: 126 },
  { id: "v-leg-07", muscle: "quads", num: 127 },
  { id: "v-ham-01", muscle: "hams", num: 131 },
  { id: "v-ham-02", muscle: "hams", num: 132 },
  { id: "v-nohy-04", muscle: "calves", num: 141 },
  { id: "v-calf-02", muscle: "calves", num: 142 },
  { id: "v-calf-03", muscle: "calves", num: 143 },
  { id: "v-calf-04", muscle: "calves", num: 144 },
  { id: "v-cardio-01", muscle: "cardio", num: 151 },
  { id: "v-cardio-02", muscle: "cardio", num: 152 },
  { id: "v-cardio-03", muscle: "cardio", num: 153 },
  { id: "v-cardio-04", muscle: "cardio", num: 154 },
  { id: "v-cardio-05", muscle: "cardio", num: 155 },
  { id: "v-spyna-01", muscle: "upper_back", num: 161 },
  { id: "v-spyna-04", muscle: "upper_back", num: 162 },
  { id: "v-spyna-02", muscle: "upper_back", num: 163 },
  { id: "v-spyna-03", muscle: "lower_back", num: 164 },
  { id: "v-grudy-04", muscle: "upper_chest", num: 171 },
  { id: "v-grudy-02", muscle: "upper_chest", num: 172 },
  { id: "v-chest-03", muscle: "upper_chest", num: 173 },
  { id: "v-grudy-01", muscle: "lower_chest", num: 181 },
  { id: "v-grudy-03", muscle: "lower_chest", num: 182 },
  { id: "v-plechi-01", muscle: "front_delt", num: 191 },
  { id: "v-plechi-02", muscle: "mid_delt", num: 192 },
  { id: "v-plechi-03", muscle: "rear_delt", num: 193 },
  { id: "v-pres-01", muscle: "upper_abs", num: 201 },
  { id: "v-pres-02", muscle: "lower_abs", num: 202 },
  { id: "v-ob-01", muscle: "obliques", num: 203 },
];

// Малюнок руху з public/exercises. Своя вправа (її немає в CATALOG) малюнка не має.
export function exercisePhoto(catalogId: string): string | null {
  return CATALOG.some((x) => x.id === catalogId) ? `/exercises/${catalogId}.svg` : null;
}

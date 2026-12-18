// Типи кабінету і списки кодів: мови, групи м’язів, цілі, розміри, клієнт і тренування.

export const LANGS = ["uk", "hu", "sk", "ro", "en", "de", "es"] as const;
export type Lang = (typeof LANGS)[number];

export const GROUPS = ["руки", "спина", "груди", "ноги", "плечі", "прес", "тренажери"] as const;
export type MuscleGroup = (typeof GROUPS)[number];

export const GOAL_IDS = ["lose", "gain", "keep"] as const;
export type GoalId = (typeof GOAL_IDS)[number];

export const MEASURES = ["arm", "leg", "waist", "shoulders", "chest"] as const;
export type MeasureKey = (typeof MEASURES)[number];

export type MuscleId =
  | "biceps"
  | "triceps"
  | "quads"
  | "hams"
  | "calves"
  | "upper_back"
  | "lower_back"
  | "upper_chest"
  | "lower_chest"
  | "front_delt"
  | "mid_delt"
  | "rear_delt"
  | "upper_abs"
  | "lower_abs"
  | "obliques"
  | "cardio";

export type WeightEntry = { date: string; kg: number };
export type MeasureEntry = { date: string } & Partial<Record<MeasureKey, number>>;

export type Exercise = {
  id: string;
  catalogId: string;
  num: number;
  name?: string;
  sets: number;
  reps: number;
  done: boolean;
};

export type MuscleBlock = {
  id: string;
  muscle: MuscleId;
  exercises: Exercise[];
};

export type GroupPlan = {
  id: string;
  group: MuscleGroup;
  blocks: MuscleBlock[];
};

export type Session = {
  date: string;
  groups: GroupPlan[];
};

export type Client = {
  num: number;
  name: string;
  goal: GoalId;
  weights: WeightEntry[];
  measures: MeasureEntry[];
  sessions: Session[];
};

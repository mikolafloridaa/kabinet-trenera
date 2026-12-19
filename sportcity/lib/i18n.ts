// Тексти екрана. Слова кожної мови — у своєму файлі в lib/texts/.

import { GOAL_IDS, type GoalId, type Lang } from "./types";
import type { Texts } from "./texts/types";
import { uk } from "./texts/uk";
import { hu } from "./texts/hu";
import { sk } from "./texts/sk";
import { ro } from "./texts/ro";
import { en } from "./texts/en";
import { de } from "./texts/de";
import { es } from "./texts/es";

export const LANG_LABEL: Record<Lang, string> = {
  uk: "Українська",
  hu: "Magyar",
  sk: "Slovenčina",
  ro: "Română",
  en: "English",
  de: "Deutsch",
  es: "Español",
};

export const I18N: Record<Lang, Texts> = { uk, hu, sk, ro, en, de, es };

/** Усі слова однієї мови. Вправи без перекладу беруть українську назву. */
export function copy(lang: Lang) {
  const base = I18N[lang];
  return {
    ...base,
    exercises: { ...I18N.uk.extraEx, ...base.exercises, ...base.extraEx },
  };
}

/**
 * Слово цілі українською для екранів без вибору мови: «схуднути», «набрати вагу», «тримати форму».
 * Коди lose, gain, keep — з GOAL_IDS, слова — з I18N.uk.goals. Коди на екран не виводимо.
 * Невідомий код — undefined.
 */
export function goalLabel(goal: string): string | undefined {
  return (GOAL_IDS as readonly string[]).includes(goal) ? I18N.uk.goals[goal as GoalId] : undefined;
}

/** Слова цілей українською. Коди lose, gain, keep на екран не виводимо. */
const goalLabels: Record<string, string> = {
  lose: "схуднути",
  gain: "набрати",
  keep: "тримати форму",
};

/** Слово цілі, або undefined, якщо код невідомий. */
export function goalLabel(goal: string): string | undefined {
  return goalLabels[goal];
}

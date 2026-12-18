// Тренування клієнта по днях.

import type { Client, Session } from "./types";

export function sessionOf(client: Client, date: string): Session {
  const sessions = client.sessions ?? [];
  return sessions.find((item) => item.date === date) ?? { date, groups: [] };
}

export function latestSessionDate(client: Client) {
  const dates = (client.sessions ?? []).map((item) => item.date).filter(Boolean).sort();
  return dates.at(-1) ?? null;
}

export function sessionLoad(session: Session) {
  return session.groups.reduce(
    (sum, g) =>
      sum +
      g.blocks.reduce(
        (bSum, b) => bSum + b.exercises.reduce((eSum, e) => eSum + e.reps, 0),
        0,
      ),
    0,
  );
}

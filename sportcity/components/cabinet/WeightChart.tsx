import LineChart from "@/components/cabinet/LineChart";
import { weightSay, weightTrend } from "@/lib/cabinet";
import { copy } from "@/lib/i18n";
import { formatDay } from "@/lib/dates";
import type { Client, Lang } from "@/lib/types";

/** Графік ваги всередині розділу «Вага і розміри». Від двох записів. */
export default function WeightChart({ client, lang }: { client: Client; lang: Lang }) {
  const t = copy(lang);
  const { sorted: wSorted, deltaPrev: wDeltaPrev, deltaStart: wDeltaStart } = weightTrend(client.weights);

  return (
    <section aria-label={t.chartWeight} className="mt-5">
      <h3 className="font-semibold">{t.chartWeight}</h3>
      {wSorted.length < 2 ? (
        <p className="mt-1 text-sm text-muted">{t.fewWeight}</p>
      ) : (
        <>
          <LineChart
            values={wSorted.map((w) => w.kg)}
            labels={wSorted.map((w) => `${formatDay(w.date, lang)}: ${w.kg} ${t.kg}`)}
          />
          <p className="mt-2 text-sm">{weightSay(t, wDeltaPrev!, t.vsPrev)}</p>
          {wDeltaStart != null && wDeltaStart !== wDeltaPrev ? (
            <p className="text-sm text-muted">{weightSay(t, wDeltaStart, t.vsStart)}</p>
          ) : null}
        </>
      )}
    </section>
  );
}

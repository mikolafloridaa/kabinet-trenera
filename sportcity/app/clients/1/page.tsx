import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import PageFrame from "@/components/ui/PageFrame";
import SkeletonLines from "@/components/ui/SkeletonLines";
import { goalLabel } from "@/components/ui/goals";
import { getClient, getWeights } from "@/lib/data";
import { pickViewState } from "@/lib/viewState";

function formatDate(date: string) {
  const [y, m, d] = date.split("-");
  return `${d}.${m}.${y}`;
}

// Стани картки: /clients/1?state=loading | empty | error — лише під час npm run dev.
export default async function ClientCardPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const state = pickViewState((await searchParams).state);
  const client = state === "empty" ? undefined : getClient(1);
  const weights = client ? getWeights(client.id) : [];

  if (state === "loading" || state === "error") {
    return (
      <PageFrame title="Картка клієнта">
        {state === "loading" ? (
          <SkeletonLines
            testId="client-card-skeleton"
            // Ім’я, ціль і кілька рядків ваги.
            lines={["h-7 w-1/2", "h-5 w-1/3", "h-5 w-2/5", "h-5 w-3/5", "h-5 w-1/2"]}
          />
        ) : (
          <ErrorState message="Не вдалося відкрити картку клієнта." />
        )}
      </PageFrame>
    );
  }

  return (
    <PageFrame title="Картка клієнта">
      <p>Тут буде одна людина: її дані або тренування.</p>
      <section>
        <h2>Дані клієнта</h2>
        {client ? (
          <>
            <p>{client.name}</p>
            <p>Ціль: {goalLabel(client.goal) ?? "не вказана"}</p>
            <h3>Вага</h3>
            {weights.length > 0 ? (
              <ul>
                {weights.map((w) => (
                  <li key={w.id}>
                    {formatDate(w.date)} — {w.kg.toLocaleString("uk-UA")} кг
                  </li>
                ))}
              </ul>
            ) : (
              <p>Записів ваги ще немає.</p>
            )}
          </>
        ) : (
          <EmptyState message="Клієнта не знайдено." />
        )}
      </section>
      <div>Тренування</div>
    </PageFrame>
  );
}

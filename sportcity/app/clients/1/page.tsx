import { Suspense } from "react";
import { PrimaryLink } from "@/components/ui/Buttons";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import PageFrame from "@/components/ui/PageFrame";
import SkeletonLines from "@/components/ui/SkeletonLines";
import { goalLabel } from "@/components/ui/goals";
import { applySimulate, getClient, getWeights } from "@/lib/data";

function formatDate(date: string) {
  const [y, m, d] = date.split("-");
  return `${d}.${m}.${y}`;
}

// Стани картки: /clients/1?simulate=slow | empty | error — лише під час npm run dev.

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default function ClientCardPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <PageFrame title="Картка клієнта">
      <Suspense
        fallback={
          <SkeletonLines
            testId="client-card-skeleton"
            // Ім’я, ціль і кілька рядків ваги.
            lines={["h-7 w-1/2", "h-5 w-1/3", "h-5 w-2/5", "h-5 w-3/5", "h-5 w-1/2"]}
          />
        }
      >
        <ClientCardContent searchParams={searchParams} />
      </Suspense>
    </PageFrame>
  );
}

async function ClientCardContent({ searchParams }: { searchParams: SearchParams }) {
  const state = await applySimulate((await searchParams).simulate);

  if (state === "error") {
    return <ErrorState message="Не вдалося відкрити картку клієнта." />;
  }

  const client = state === "empty" ? undefined : getClient(1);
  const weights = client ? getWeights(client.id) : [];

  return (
    <>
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
          <EmptyState
            message="Клієнта не знайдено."
            action={<PrimaryLink href="/clients">Додати клієнта</PrimaryLink>}
          />
        )}
      </section>
      <div>Тренування</div>
    </>
  );
}

import { Suspense } from "react";
import ClientsBoard from "@/components/ClientsBoard";
import ErrorState from "@/components/ui/ErrorState";
import PageFrame from "@/components/ui/PageFrame";
import SkeletonLines from "@/components/ui/SkeletonLines";
import { goalLabel } from "@/components/ui/goals";
import { applySimulate, getClients } from "@/lib/data";

// Стани екрана за розділом UI States у docs/PROJECT_DESIGN.md.
// Для перевірки: /clients?simulate=slow | empty | error — лише під час npm run dev.

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default function ClientsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <PageFrame title="Список клієнтів" narrow backHref="/menu">
      <Suspense
        fallback={
          <SkeletonLines
            testId="clients-skeleton"
            // Плашка пошуку і кілька рядків імен.
            lines={["h-12 w-full", "h-6 w-2/3", "h-6 w-1/2", "h-6 w-3/5", "h-6 w-2/5"]}
          />
        }
      >
        <ClientsContent searchParams={searchParams} />
      </Suspense>
    </PageFrame>
  );
}

async function ClientsContent({ searchParams }: { searchParams: SearchParams }) {
  const state = await applySimulate((await searchParams).simulate);

  if (state === "error") {
    return <ErrorState message="Не вдалося відкрити список клієнтів." />;
  }

  // У шматок списку йдуть лише ім’я і слово цілі: коди цілей туди не потрапляють.
  const clients =
    state === "empty"
      ? []
      : getClients().map((client) => ({
          id: client.id,
          name: client.name,
          goalText: goalLabel(client.goal) ?? "ціль не вказана",
        }));

  return <ClientsBoard initialClients={clients} />;
}

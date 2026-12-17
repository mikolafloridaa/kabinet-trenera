import ClientsBoard from "@/components/ClientsBoard";
import ErrorState from "@/components/ui/ErrorState";
import PageFrame from "@/components/ui/PageFrame";
import SkeletonLines from "@/components/ui/SkeletonLines";
import { goalLabel } from "@/components/ui/goals";
import { getClients } from "@/lib/data";

// Стани екрана за розділом UI States у docs/PROJECT_DESIGN.md.
// Для перевірки: /clients?state=loading | empty | error.
// Це працює лише в режимі розробки (npm run dev). У зібраному сайті слово в адресі нічого не змінює.
type ViewState = "loading" | "empty" | "error" | "success";

function pickState(value: string | string[] | undefined): ViewState {
  if (process.env.NODE_ENV !== "development") return "success";
  return value === "loading" || value === "empty" || value === "error" ? value : "success";
}

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const state = pickState((await searchParams).state);

  // У шматок списку йдуть лише ім’я і слово цілі: коди цілей туди не потрапляють.
  const clients =
    state === "empty"
      ? []
      : getClients().map((client) => ({
          id: client.id,
          name: client.name,
          goalText: goalLabel(client.goal) ?? "ціль не вказана",
        }));

  return (
    <PageFrame title="Список клієнтів" narrow backHref="/menu">
      {state === "loading" ? (
        <SkeletonLines
          testId="clients-skeleton"
          // Плашка пошуку і кілька рядків імен.
          lines={["h-12 w-full", "h-6 w-2/3", "h-6 w-1/2", "h-6 w-3/5", "h-6 w-2/5"]}
        />
      ) : state === "error" ? (
        <ErrorState message="Не вдалося відкрити список клієнтів." />
      ) : (
        <ClientsBoard initialClients={clients} />
      )}
    </PageFrame>
  );
}

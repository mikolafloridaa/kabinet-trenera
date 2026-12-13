import ClientsBoard from "@/components/ClientsBoard";
import PageFrame from "@/components/ui/PageFrame";
import { goalLabel } from "@/components/ui/goals";
import { getClients } from "@/lib/data";

export default function ClientsPage() {
  // У шматок списку йдуть лише ім’я і слово цілі: коди цілей туди не потрапляють.
  const clients = getClients().map((client) => ({
    id: client.id,
    name: client.name,
    goalText: goalLabel(client.goal) ?? "ціль не вказана",
  }));

  return (
    <PageFrame title="Список клієнтів">
      <p>Тут будуть усі клієнти тренера й анкета нового клієнта.</p>
      <ClientsBoard initialClients={clients} />
    </PageFrame>
  );
}

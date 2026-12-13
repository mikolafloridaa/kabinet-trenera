import PageFrame from "@/components/ui/PageFrame";
import { goalLabel } from "@/components/ui/goals";
import { getClients } from "@/lib/data";

export default function ClientsPage() {
  const clients = getClients();

  return (
    <PageFrame title="Список клієнтів">
      <p>Тут будуть усі клієнти тренера й анкета нового клієнта.</p>
      <ul>
        {clients.map((client) => (
          <li key={client.id}>
            {client.name} — {goalLabel(client.goal) ?? "ціль не вказана"}
          </li>
        ))}
      </ul>
      <div>Анкета «Додати клієнта» з’явиться тут</div>
    </PageFrame>
  );
}

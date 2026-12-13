import { getClients } from "@/lib/data";

const goalLabels: Record<string, string> = {
  lose: "схуднути",
  gain: "набрати",
  keep: "тримати форму",
};

export default function ClientsPage() {
  const clients = getClients();

  return (
    <main className="p-6">
      <h1 className="text-2xl font-semibold">Список клієнтів</h1>
      <p>Тут будуть усі клієнти тренера й анкета нового клієнта.</p>
      <ul>
        {clients.map((client) => (
          <li key={client.id}>
            {client.name} — {goalLabels[client.goal] ?? "ціль не вказана"}
          </li>
        ))}
      </ul>
      <div>Анкета «Додати клієнта» з’явиться тут</div>
    </main>
  );
}

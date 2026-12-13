import { getClient, getWeights } from "@/lib/data";

const goalLabels: Record<string, string> = {
  lose: "схуднути",
  gain: "набрати",
  keep: "тримати форму",
};

function formatDate(date: string) {
  const [y, m, d] = date.split("-");
  return `${d}.${m}.${y}`;
}

export default function ClientCardPage() {
  const client = getClient(1);
  const weights = client ? getWeights(client.id) : [];

  return (
    <main className="p-6">
      <h1 className="text-2xl font-semibold">Картка клієнта</h1>
      <p>Тут буде одна людина: її дані або тренування.</p>
      <section>
        <h2>Дані клієнта</h2>
        {client ? (
          <>
            <p>{client.name}</p>
            <p>Ціль: {goalLabels[client.goal] ?? "не вказана"}</p>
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
          <p>Клієнта не знайдено.</p>
        )}
      </section>
      <div>Тренування</div>
    </main>
  );
}

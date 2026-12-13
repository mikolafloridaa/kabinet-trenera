import PageFrame from "@/components/ui/PageFrame";
import { goalLabel } from "@/components/ui/goals";
import { getClient, getWeights } from "@/lib/data";

function formatDate(date: string) {
  const [y, m, d] = date.split("-");
  return `${d}.${m}.${y}`;
}

export default function ClientCardPage() {
  const client = getClient(1);
  const weights = client ? getWeights(client.id) : [];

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
          <p>Клієнта не знайдено.</p>
        )}
      </section>
      <div>Тренування</div>
    </PageFrame>
  );
}

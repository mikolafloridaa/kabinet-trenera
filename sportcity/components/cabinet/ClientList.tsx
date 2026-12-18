import type { T } from "@/lib/cabinet";
import type { Client } from "@/lib/trainer";

/** Список клієнтів: рядок відкриває картку, червона кнопка видаляє. */
export default function ClientList({
  t,
  clients,
  onBack,
  onOpen,
  onDelete,
}: {
  t: T;
  clients: Client[];
  onBack: () => void;
  onOpen: (item: Client) => void;
  onDelete: (item: Client) => void;
}) {
  return (
    <>
      <button
        className="mt-3 rounded-2xl border border-line bg-white px-4 py-2.5 font-semibold"
        onClick={onBack}
      >
        ← {t.back}
      </button>
      <h1 className="mt-4 text-2xl font-bold">{t.clients}</h1>
      <ul className="mt-4 space-y-2">
        {clients.map((item) => (
          <li key={item.num} className="flex items-stretch gap-2">
            {/* Рядок клієнта — одна кнопка: ім’я і ціль. */}
            <button
              className="min-w-0 flex-1 rounded-2xl border border-line bg-white px-4 py-3 text-left"
              onClick={() => onOpen(item)}
            >
              <span className="block truncate text-lg font-semibold">{item.name}</span>
              <span className="block text-sm text-muted">{t.goals[item.goal]}</span>
            </button>
            <button
              className="shrink-0 rounded-2xl border border-line bg-white px-3 text-sm font-semibold text-warn"
              onClick={() => onDelete(item)}
            >
              {t.deleteClient}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

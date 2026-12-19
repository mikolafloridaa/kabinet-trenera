"use client";

import { useState, useSyncExternalStore } from "react";
import AddClientForm, { type NewClient } from "@/components/AddClientForm";
import ClientSearch, { type ClientListItem } from "@/components/ClientSearch";
import { PrimaryButton } from "@/components/ui/Buttons";
import EmptyState from "@/components/ui/EmptyState";
import { addNewClient } from "@/lib/cabinet";
import { SERVER_CLIENTS, listenBrowser, readClients, writeClients } from "@/lib/cabinet-store";
import { goalLabel } from "@/lib/i18n";

// Список клієнтів разом з анкетою. Список спільний з кабінетом на «/»: лежить у пам’яті браузера.
// Новий клієнт з анкети з’являється і тут, і в кабінеті.
// Кошик прибирає людину лише з цього списку на сторінці. Після оновлення сторінки всі на місці.

export default function ClientsBoard({ initialClients }: { initialClients: ClientListItem[] }) {
  const stored = useSyncExternalStore(listenBrowser, readClients, () => SERVER_CLIENTS);
  const [removedIds, setRemovedIds] = useState<number[]>([]);

  // Порожній стан сторінки (?simulate=empty) приходить порожнім списком — тоді показуємо порожньо.
  const source: ClientListItem[] =
    initialClients.length === 0
      ? []
      : stored.map((c) => ({ id: c.num, name: c.name, goalText: goalLabel(c.goal) ?? "ціль не вказана" }));

  const clients = source
    .filter((c) => !removedIds.includes(c.id))
    .sort((a, b) => a.name.localeCompare(b.name, "uk"));

  function remove(id: number) {
    setRemovedIds((prev) => [...prev, id]);
  }

  function add(client: NewClient) {
    let visit = null;
    if (client.measure) {
      const { date, kg, ...sizes } = client.measure;
      visit = { date, kg, sizes };
    }
    writeClients(addNewClient(readClients(), { ok: true, name: client.name, visit, droppedSizes: false }, client.goal));
  }

  // «Додати клієнта» на порожній полиці веде до анкети нижче, на цій самій сторінці.
  function goToForm() {
    const field = document.getElementById("add-client-name");
    field?.scrollIntoView({ behavior: "smooth", block: "center" });
    field?.focus({ preventScroll: true });
  }

  return (
    <>
      {clients.length === 0 ? (
        <EmptyState
          message="Ще немає жодного клієнта"
          action={
            <PrimaryButton type="button" onClick={goToForm}>
              Додати клієнта
            </PrimaryButton>
          }
        />
      ) : (
        <ClientSearch clients={clients} onRemove={remove} />
      )}
      <AddClientForm onAdd={add} />
    </>
  );
}

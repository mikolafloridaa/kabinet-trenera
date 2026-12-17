"use client";

import { useState } from "react";
import AddClientForm, { type NewClient } from "@/components/AddClientForm";
import ClientSearch, { type ClientListItem } from "@/components/ClientSearch";
import { PrimaryButton } from "@/components/ui/Buttons";
import EmptyState from "@/components/ui/EmptyState";
import { goalLabel } from "@/components/ui/goals";

// Список клієнтів разом з анкетою: новий клієнт одразу стає в той самий список.
// Нові записи живуть лише на цій сторінці. У базу і в робочий кабінет не йдуть.

type Added = ClientListItem & { measure: NewClient["measure"] };

export default function ClientsBoard({ initialClients }: { initialClients: ClientListItem[] }) {
  const [added, setAdded] = useState<Added[]>([]);
  // Кошик прибирає людину лише з цього списку на сторінці. Після оновлення сторінки всі на місці.
  const [removedIds, setRemovedIds] = useState<number[]>([]);

  const clients = [...initialClients, ...added]
    .filter((c) => !removedIds.includes(c.id))
    .sort((a, b) => a.name.localeCompare(b.name, "uk"));

  function remove(id: number) {
    setRemovedIds((prev) => [...prev, id]);
  }

  function add(client: NewClient) {
    setAdded((prev) => {
      const nextId = Math.max(0, ...initialClients.map((c) => c.id), ...prev.map((c) => c.id)) + 1;
      return [
        ...prev,
        {
          id: nextId,
          name: client.name,
          goalText: goalLabel(client.goal) ?? "ціль не вказана",
          measure: client.measure,
        },
      ];
    });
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

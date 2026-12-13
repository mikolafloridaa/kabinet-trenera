"use client";

import { useState } from "react";
import AddClientForm, { type NewClient } from "@/components/AddClientForm";
import ClientSearch, { type ClientListItem } from "@/components/ClientSearch";
import { goalLabel } from "@/components/ui/goals";

// Список клієнтів разом з анкетою: новий клієнт одразу стає в той самий список.
// Нові записи живуть лише на цій сторінці. У базу і в робочий кабінет не йдуть.

type Added = ClientListItem & { measure: NewClient["measure"] };

export default function ClientsBoard({ initialClients }: { initialClients: ClientListItem[] }) {
  const [added, setAdded] = useState<Added[]>([]);

  const clients = [...initialClients, ...added].sort((a, b) => a.name.localeCompare(b.name, "uk"));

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

  return (
    <>
      <ClientSearch clients={clients} />
      <AddClientForm onAdd={add} />
    </>
  );
}

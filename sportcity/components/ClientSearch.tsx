"use client";

import { useState } from "react";
import { OutlineButton } from "@/components/ui/Buttons";

export type ClientListItem = {
  id: number;
  name: string;
  goalText: string;
};

/** Пошук клієнта за ім’ям. Список оновлюється під час введення. */
export default function ClientSearch({ clients }: { clients: ClientListItem[] }) {
  const [query, setQuery] = useState("");

  const needle = query.trim().toLocaleLowerCase("uk");
  const found = needle
    ? clients.filter((c) => c.name.toLocaleLowerCase("uk").includes(needle))
    : clients;

  if (clients.length === 0) {
    return <p>Ще немає жодного клієнта</p>;
  }

  return (
    <div>
      <label>
        <span>Пошук за ім’ям</span>{" "}
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      {found.length > 0 ? (
        <ul>
          {found.map((client) => (
            <li key={client.id}>
              {client.name} — {client.goalText}
            </li>
          ))}
        </ul>
      ) : (
        <div>
          <p>Нічого не знайдено</p>
          <OutlineButton type="button" onClick={() => setQuery("")}>
            Скинути пошук
          </OutlineButton>
        </div>
      )}
    </div>
  );
}

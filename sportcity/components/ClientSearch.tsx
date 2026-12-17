"use client";

import { useState } from "react";
import { OutlineButton } from "@/components/ui/Buttons";

export type ClientListItem = {
  id: number;
  name: string;
  goalText: string;
};

/** Червоний кошик тонкими лініями, колір — фарба danger. */
function TrashIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6" />
    </svg>
  );
}

type Props = {
  clients: ClientListItem[];
  /** Прибрати людину лише з цього списку. */
  onRemove: (id: number) => void;
};

/** Пошук клієнта за ім’ям. Список оновлюється під час введення. */
export default function ClientSearch({ clients, onRemove }: Props) {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const needle = query.trim().toLocaleLowerCase("uk");
  const found = needle
    ? clients.filter((c) => c.name.toLocaleLowerCase("uk").includes(needle))
    : clients;

  return (
    <div className="mt-6">
      <label className="block">
        <span className="text-muted">Пошук за ім’ям</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="mt-1 block w-full rounded-button border border-line bg-card px-3.5 py-3"
        />
      </label>
      {found.length > 0 ? (
        <ul className="mt-6 grid gap-gap">
          {found.map((client) => (
            <li
              key={client.id}
              className="flex items-center gap-gap rounded-card border border-line bg-card p-2"
            >
              <button
                type="button"
                aria-pressed={selectedId === client.id}
                onClick={() => setSelectedId(client.id)}
                className={`min-w-0 flex-1 rounded-button p-card text-left ${
                  selectedId === client.id ? "bg-soft" : ""
                }`.trim()}
              >
                <span className="block text-name text-ink">{client.name}</span>
                <span className="mt-1 block text-body text-muted">{client.goalText}</span>
              </button>
              <button
                type="button"
                aria-label={`Видалити ${client.name}`}
                onClick={() => onRemove(client.id)}
                className="shrink-0 rounded-button p-3 text-danger"
              >
                <TrashIcon />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 rounded-card border border-dashed border-line bg-card p-card text-center">
          <p className="text-muted">Нічого не знайдено</p>
          <OutlineButton type="button" onClick={() => setQuery("")} className="mt-gap">
            Скинути пошук
          </OutlineButton>
        </div>
      )}
    </div>
  );
}

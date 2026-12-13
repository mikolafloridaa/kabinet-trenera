"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "Вхід" },
  { href: "/menu", label: "Меню" },
  { href: "/clients", label: "Список клієнтів" },
  { href: "/clients/1", label: "Картка клієнта" },
];

export default function NavMenu() {
  const pathname = usePathname();

  return (
    <nav aria-label="Головне меню" className="flex flex-wrap gap-2 border-b border-ink/10 px-4 py-3">
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={
              active
                ? "rounded-md bg-ink px-3 py-1 text-paper"
                : "rounded-md px-3 py-1 hover:bg-ink/10"
            }
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

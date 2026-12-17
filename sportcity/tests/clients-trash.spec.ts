import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

// Список /clients: червоний кошик біля кожного імені і бежева підсвітка натиснутого рядка.
// Макет: docs/design/08-lovable-kliyenty.png. Кольори — фарби danger і soft з app/globals.css.

const NAMES = [
  "Анна Коваль",
  "Богдан Мельник",
  "Ірина Шевченко",
  "Максим Кравець",
  "Олена Литвин",
  "Тарас Гнатюк",
];

const rows = (page: Page) => page.getByRole("listitem");
const row = (page: Page, name: string) => rows(page).filter({ hasText: name });
const trash = (page: Page, name: string) => page.getByRole("button", { name: `Видалити ${name}` });
const rowButton = (page: Page, name: string) => row(page, name).getByRole("button", { name: new RegExp(`^${name}`) });

/** Колір фарби, як він записаний у app/globals.css, у вигляді rgb(...) — так його віддає браузер. */
function paint(token: string) {
  const css = readFileSync(path.join(__dirname, "..", "app", "globals.css"), "utf8");
  const hex = css.match(new RegExp(`--color-${token}:\\s*#([0-9a-f]{6})`, "i"))?.[1];
  if (!hex) throw new Error(`Фарби ${token} немає в app/globals.css`);
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgb(${r}, ${g}, ${b})`;
}

test.beforeEach(async ({ page }) => {
  await page.goto("/clients");
  await expect(rows(page)).toHaveCount(6);
});

test("Кошик: на початку шість імен, біля кожного червоний кошик фарби danger", async ({ page }) => {
  const danger = paint("danger");
  for (const name of NAMES) {
    await expect(row(page, name)).toBeVisible();
    await expect(trash(page, name)).toBeVisible();
    await expect(trash(page, name)).toHaveCSS("color", danger);
  }
});

test("Кошик: прибирає лише цю людину, після оновлення сторінки знову шість імен", async ({ page }) => {
  await trash(page, "Богдан Мельник").click();

  await expect(rows(page)).toHaveCount(5);
  await expect(page.getByText("Богдан Мельник")).toHaveCount(0);
  for (const name of NAMES.filter((n) => n !== "Богдан Мельник")) {
    await expect(row(page, name)).toBeVisible();
  }

  await page.reload();
  await expect(rows(page)).toHaveCount(6);
  await expect(row(page, "Богдан Мельник")).toBeVisible();
});

test("Кошик: коли прибрано всіх, видно «Ще немає жодного клієнта»", async ({ page }) => {
  for (const name of NAMES) await trash(page, name).click();
  await expect(rows(page)).toHaveCount(0);
  await expect(page.getByText("Ще немає жодного клієнта")).toBeVisible();
});

test("Підсвітка: натиснутий рядок бежевий, фарба soft; інші рядки без неї", async ({ page }) => {
  const soft = paint("soft");

  await rowButton(page, "Анна Коваль").click();
  await expect(rowButton(page, "Анна Коваль")).toHaveAttribute("aria-pressed", "true");
  await expect(rowButton(page, "Анна Коваль")).toHaveCSS("background-color", soft);
  await expect(rowButton(page, "Ірина Шевченко")).toHaveAttribute("aria-pressed", "false");
  await expect(rowButton(page, "Ірина Шевченко")).not.toHaveCSS("background-color", soft);

  await rowButton(page, "Ірина Шевченко").click();
  await expect(rowButton(page, "Ірина Шевченко")).toHaveCSS("background-color", soft);
  await expect(rowButton(page, "Анна Коваль")).not.toHaveCSS("background-color", soft);
});

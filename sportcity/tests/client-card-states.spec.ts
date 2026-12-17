import { expect, test } from "@playwright/test";

// Стани картки клієнта /clients/1. Слово ?simulate= в адресі працює лише на npm run dev.

test("Картка клієнта Loading: сірі смужки замість даних, через 2 секунди Анна Коваль", async ({ page }) => {
  const start = Date.now();
  await page.goto("/clients/1?simulate=slow", { waitUntil: "commit" });
  await expect(page.getByTestId("client-card-skeleton")).toBeVisible();
  await expect(page.getByText("Анна Коваль")).toHaveCount(0);

  await expect(page.getByText("Анна Коваль")).toBeVisible({ timeout: 10_000 });
  expect(Date.now() - start).toBeGreaterThanOrEqual(2000);
  await expect(page.getByTestId("client-card-skeleton")).toHaveCount(0);
});

test("Картка клієнта Empty: «Клієнта не знайдено.»", async ({ page }) => {
  await page.goto("/clients/1?simulate=empty");
  await expect(page.getByText("Клієнта не знайдено.")).toBeVisible();
  await expect(page.getByText("Анна Коваль")).toHaveCount(0);
});

test("Картка клієнта Error: напис і «Спробувати ще раз» знову відкриває Анну Коваль", async ({ page }) => {
  await page.goto("/clients/1?simulate=error");
  await expect(page.getByText("Не вдалося відкрити картку клієнта.")).toBeVisible();

  await page.getByRole("button", { name: "Спробувати ще раз" }).click();
  await expect(page).toHaveURL("/clients/1");
  await expect(page.getByText("Анна Коваль")).toBeVisible();
});

test("Картка клієнта Success: звичайна адреса показує Анну Коваль", async ({ page }) => {
  await page.goto("/clients/1");
  await expect(page.getByText("Анна Коваль")).toBeVisible();
});

test("Картка клієнта Empty: кнопка «Додати клієнта» відкриває список /clients", async ({ page }) => {
  await page.goto("/clients/1?simulate=empty");
  await expect(page.getByText("Клієнта не знайдено.")).toBeVisible();

  await page.getByRole("link", { name: "Додати клієнта" }).click();
  await expect(page).toHaveURL("/clients");
  await expect(page.getByRole("heading", { name: "Список клієнтів" })).toBeVisible();
  await expect(page.getByRole("listitem")).toHaveCount(6);
});

test("Картка клієнта Success: у звичайній картці Анни немає кнопки «Додати клієнта»", async ({ page }) => {
  await page.goto("/clients/1");
  await expect(page.getByText("Анна Коваль")).toBeVisible();
  await expect(page.getByText("Клієнта не знайдено.")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Додати клієнта" })).toHaveCount(0);
});

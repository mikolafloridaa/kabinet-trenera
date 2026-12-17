import { expect, test } from "@playwright/test";

// Дві перевірки для списку клієнтів /clients за розділом UI States у docs/PROJECT_DESIGN.md.
// Тести йдуть на npm run dev: лише там слово ?simulate= в адресі вмикає стан.

test("Список клієнтів: адреса з empty показує «Ще немає жодного клієнта»", async ({ page }) => {
  await page.goto("/clients?simulate=empty");
  await expect(page.getByText("Ще немає жодного клієнта")).toBeVisible();
});

test("Список клієнтів: адреса з error показує «Не вдалося відкрити список клієнтів.»", async ({ page }) => {
  await page.goto("/clients?simulate=error");
  await expect(page.getByText("Не вдалося відкрити список клієнтів.")).toBeVisible();
});

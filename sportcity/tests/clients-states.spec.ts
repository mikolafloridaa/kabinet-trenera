import { expect, test } from "@playwright/test";

// Стани екрана /clients за розділом UI States у docs/PROJECT_DESIGN.md.
// Тести йдуть на npm run dev: лише там слово ?simulate= в адресі вмикає стан.

test("UI States Loading: сірі плашки замість пошуку й імен, через 2 секунди звичайний список", async ({ page }) => {
  const start = Date.now();
  await page.goto("/clients?simulate=slow", { waitUntil: "commit" });
  await expect(page.getByTestId("clients-skeleton")).toBeVisible();
  await expect(page.getByRole("searchbox")).toHaveCount(0);
  await expect(page.getByRole("listitem")).toHaveCount(0);

  await expect(page.getByRole("listitem")).toHaveCount(6, { timeout: 10_000 });
  expect(Date.now() - start).toBeGreaterThanOrEqual(2000);
  await expect(page.getByTestId("clients-skeleton")).toHaveCount(0);
  await expect(page.getByRole("searchbox")).toBeVisible();
});

test("UI States Empty: «Ще немає жодного клієнта», кнопка веде до анкети", async ({ page }) => {
  await page.goto("/clients?simulate=empty");
  await expect(page.getByText("Ще немає жодного клієнта")).toBeVisible();
  await expect(page.getByRole("searchbox")).toHaveCount(0);

  await page.getByRole("button", { name: "Додати клієнта" }).click();
  await expect(page.locator("form").getByLabel("Ім’я")).toBeFocused();
});

test("UI States Error: напис і «Спробувати ще раз» знову відкриває список", async ({ page }) => {
  await page.goto("/clients?simulate=error");
  await expect(page.getByText("Не вдалося відкрити список клієнтів.")).toBeVisible();
  await expect(page.getByRole("listitem")).toHaveCount(0);

  await page.getByRole("button", { name: "Спробувати ще раз" }).click();
  await expect(page).toHaveURL("/clients");
  await expect(page.getByRole("listitem")).toHaveCount(6);
});

test("UI States Success: звичайний список клієнтів", async ({ page }) => {
  await page.goto("/clients");
  await expect(page.getByRole("searchbox")).toBeVisible();
  await expect(page.getByRole("listitem")).toHaveCount(6);
});

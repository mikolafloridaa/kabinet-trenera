import { expect, test, type Page } from "@playwright/test";

// Тести фіксують поточну поведінку екрана входу TrainerApp: вхід, вихід і мова.

const loginButton = (page: Page, name = "Увійти як Олег Бондар") =>
  page.getByRole("button", { name, exact: true });
const langSelect = (page: Page) => page.getByRole("combobox").filter({ hasText: "English" });

test("Вхід: кнопка «Увійти як Олег Бондар» видна одразу, напису «Завантаження…» немає", async ({ page }) => {
  await page.goto("/");
  await expect(loginButton(page)).toBeVisible();
  await expect(page.getByText("Завантаження…")).toHaveCount(0);
});

test("Вихід: після входу кнопка «Вийти» повертає на екран входу", async ({ page }) => {
  await page.goto("/");
  await loginButton(page).click();
  await expect(page.getByRole("heading", { level: 1, name: "Олег Бондар" })).toBeVisible();
  await expect(loginButton(page)).toHaveCount(0);

  await page.getByRole("button", { name: "Вийти", exact: true }).click();
  await expect(loginButton(page)).toBeVisible();
  await expect(page.getByRole("button", { name: "Вийти", exact: true })).toHaveCount(0);
});

test("Мова: English показує «Sign in as Oleh Bondar», Українська повертає «Увійти як Олег Бондар»", async ({ page }) => {
  await page.goto("/");
  await expect(langSelect(page)).toHaveValue("uk");

  await langSelect(page).selectOption({ label: "English" });
  await expect(loginButton(page, "Sign in as Oleh Bondar")).toBeVisible();
  await expect(loginButton(page)).toHaveCount(0);

  await langSelect(page).selectOption({ label: "Українська" });
  await expect(loginButton(page)).toBeVisible();
  await expect(loginButton(page, "Sign in as Oleh Bondar")).toHaveCount(0);
});

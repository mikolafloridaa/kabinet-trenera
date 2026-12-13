import { expect, test, type Page } from "@playwright/test";

// Охоронець проходить верхню смужку меню за docs/PROJECT_DESIGN.md (Screen Map).

const nav = (page: Page) => page.getByRole("navigation", { name: "Головне меню" });

test("Навігація: «Вхід» відкриває кнопку «Увійти як Олег Бондар»", async ({ page }) => {
  await page.goto("/menu");
  await nav(page).getByRole("link", { name: "Вхід", exact: true }).click();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("button", { name: "Увійти як Олег Бондар" })).toBeVisible();
});

test("Навігація: «Меню» відкриває заголовок «Меню»", async ({ page }) => {
  await page.goto("/clients");
  await nav(page).getByRole("link", { name: "Меню", exact: true }).click();
  await expect(page).toHaveURL("/menu");
  await expect(page.getByRole("heading", { level: 1, name: "Меню" })).toBeVisible();
});

test("Навігація: «Список клієнтів» відкриває заголовок «Список клієнтів»", async ({ page }) => {
  await page.goto("/menu");
  await nav(page).getByRole("link", { name: "Список клієнтів", exact: true }).click();
  await expect(page).toHaveURL("/clients");
  await expect(page.getByRole("heading", { level: 1, name: "Список клієнтів" })).toBeVisible();
});

test("Навігація: «Картка клієнта» відкриває заголовок «Картка клієнта»", async ({ page }) => {
  await page.goto("/menu");
  await nav(page).getByRole("link", { name: "Картка клієнта", exact: true }).click();
  await expect(page).toHaveURL("/clients/1");
  await expect(page.getByRole("heading", { level: 1, name: "Картка клієнта" })).toBeVisible();
});

test("Навігація: невідома адреса показує «Такої адреси немає»", async ({ page }) => {
  await page.goto("/немає-такої");
  await expect(page.getByRole("heading", { name: "Такої адреси немає" })).toBeVisible();
});

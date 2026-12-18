import { expect, test, type Page } from "@playwright/test";

// Анкета «Додати клієнта» на /clients за docs/FORMS.md.

const form = (page: Page) => page.locator("form");
const listItems = (page: Page) => page.getByRole("listitem");

function localIso(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

test("FORMS 1 порожнє ім’я: «Вкажіть ім’я клієнта.», нової людини немає", async ({ page }) => {
  await page.goto("/clients");
  await expect(listItems(page)).toHaveCount(6);

  await form(page).getByLabel("схуднути", { exact: true }).check();
  await form(page).getByRole("button", { name: "Зберегти" }).click();

  await expect(form(page).getByText("Вкажіть ім’я клієнта.")).toBeVisible();
  await expect(listItems(page)).toHaveCount(6);
});

test("FORMS 2 дата з майбутнього: «Дата не може бути з майбутнього.», ім’я лишається", async ({ page }) => {
  await page.goto("/clients");
  await expect(listItems(page)).toHaveCount(6);

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  await form(page).getByLabel("Ім’я").fill("Марта");
  await form(page).getByLabel("набрати вагу", { exact: true }).check();
  await form(page).getByLabel("Дата").fill(localIso(tomorrow));
  await form(page).getByRole("button", { name: "Зберегти" }).click();

  await expect(form(page).getByText("Дата не може бути з майбутнього.")).toBeVisible();
  await expect(form(page).getByLabel("Ім’я")).toHaveValue("Марта");
  await expect(page.getByText("Марта", { exact: false }).and(page.getByRole("listitem"))).toHaveCount(0);
  await expect(listItems(page)).toHaveCount(6);
});

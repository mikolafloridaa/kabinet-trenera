import { expect, test, type Page } from "@playwright/test";

// Тести за docs/ACCEPTANCE_CRITERIA.md. Кожен тест відкриває сторінку з чистим
// сховищем браузера, тому починає з тих самих записів: Анна, Богдан, Ірина.

async function openClients(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Увійти як Олег Бондар" }).click();
  await page.getByRole("button", { name: "Клієнти", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Клієнти" })).toBeVisible();
}

function clientRow(page: Page, name: string) {
  return page.getByRole("listitem").filter({ has: page.getByText(name, { exact: true }) });
}

async function openCard(page: Page, name: string) {
  await openClients(page);
  await clientRow(page, name).getByRole("button", { name: "Відкрити картку" }).click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
}

function bicepsBlock(page: Page) {
  return page.locator("article").filter({ has: page.getByRole("heading", { level: 4, name: "біцепс", exact: true }) });
}

const weightButton = (page: Page) => page.getByRole("button", { name: /^Вага/ });

test("AC01 відкрити картку Анни і побачити план на понеділок", async ({ page }) => {
  await openCard(page, "Анна Коваль");
  await page.getByRole("button", { name: /понеділок/ }).click();

  await expect(page.getByText("згинання з гантелями")).toBeVisible();
  await expect(page.getByText("молотки")).toBeVisible();
  await expect(page.getByText("План на цей день ще не складено")).toHaveCount(0);

  const text = await page.locator("main").innerText();
  expect(text).not.toMatch(/v-[a-z]/);
  expect(text).not.toContain("001");
});

test("AC02 порожнє ім’я не зберігається", async ({ page }) => {
  await openClients(page);
  const before = await page.getByRole("button", { name: "Відкрити картку" }).count();

  await page.getByRole("button", { name: "Додати клієнта" }).click();
  await page.getByRole("button", { name: "Зберегти" }).click();

  await expect(page.getByText("Вкажіть ім’я клієнта.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Відкрити картку" })).toHaveCount(before);
});

test("AC03 підходи або повтори 0 не зберігаються", async ({ page }) => {
  await openCard(page, "Анна Коваль");
  const block = bicepsBlock(page);
  const rows = block.locator("ol > li");
  await expect(rows).toHaveCount(2);

  await block.getByRole("button", { name: "Додати вправу" }).click();
  await block.getByLabel("Підходи").last().fill("0");
  await block.getByRole("button", { name: "Зберегти вправу" }).click();
  await expect(block.getByText("Кількість підходів має бути більшою за нуль.")).toBeVisible();
  await expect(rows).toHaveCount(2);

  await block.getByLabel("Підходи").last().fill("3");
  await block.getByLabel("Повтори").last().fill("0");
  await block.getByRole("button", { name: "Зберегти вправу" }).click();
  await expect(block.getByText("Кількість повторів має бути більшою за нуль.")).toBeVisible();
  await expect(rows).toHaveCount(2);
});

test("AC04 новий клієнт Ірина з ціллю «тримати форму»", async ({ page }) => {
  await openClients(page);
  const before = await page.getByRole("button", { name: "Відкрити картку" }).count();

  await page.getByRole("button", { name: "Додати клієнта" }).click();
  await page.locator("form input").fill("Ірина");
  await page.locator("form").getByRole("button", { name: "тримати форму" }).click();
  await page.getByRole("button", { name: "Зберегти" }).click();

  await expect(page.getByRole("button", { name: "Відкрити картку" })).toHaveCount(before + 1);
  const row = clientRow(page, "Ірина");
  await expect(row.getByText("тримати форму")).toBeVisible();

  await row.getByRole("button", { name: "Відкрити картку" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Ірина" })).toBeVisible();
});

test("AC05 вага 63.6 на дату і графік без перезавантаження", async ({ page }) => {
  await openCard(page, "Анна Коваль");
  const points = page.locator("svg circle");
  const pointsBefore = await points.count();

  // Позначка, яка зникне, якщо сторінка перезавантажиться.
  await page.evaluate(() => ((window as unknown as { __noReload: boolean }).__noReload = true));

  await weightButton(page).click();
  // Дата в календарі: 15-те число поточного місяця (такої дати в записах Анни немає).
  await page.locator(".grid-cols-7").getByRole("button", { name: "15", exact: true }).click();
  await page.getByPlaceholder("63.6").fill("63.6");
  await page.getByRole("button", { name: "Зберегти", exact: true }).click();

  await expect(weightButton(page)).toHaveText(/63\.6 кг/);
  await expect(points).toHaveCount(pointsBefore + 1);
  expect(await page.evaluate(() => (window as unknown as { __noReload?: boolean }).__noReload)).toBe(true);
});

test("AC06 видалення з питанням: «ні» лишає, «так» видаляє", async ({ page }) => {
  await openClients(page);
  const row = clientRow(page, "Богдан Мельник");

  page.once("dialog", (dialog) => dialog.dismiss());
  await row.getByRole("button", { name: "Видалити" }).click();
  await expect(row).toBeVisible();

  page.once("dialog", (dialog) => dialog.accept());
  await row.getByRole("button", { name: "Видалити" }).click();
  await expect(page.getByText("Богдан Мельник", { exact: true })).toHaveCount(0);
});

test("AC07 у блоці біцепса не більше 10 вправ", async ({ page }) => {
  await openCard(page, "Анна Коваль");
  const block = bicepsBlock(page);
  const rows = block.locator("ol > li");
  await expect(rows).toHaveCount(2);

  for (let n = 3; n <= 10; n++) {
    await block.getByRole("button", { name: "Додати вправу" }).click();
    await block.getByRole("button", { name: "Зберегти вправу" }).click();
    await expect(rows).toHaveCount(n);
  }

  await block.getByRole("button", { name: "Додати вправу" }).click();
  await expect(block.getByText("У цьому блоці вже 10 вправ. Більше додати не можна.")).toBeVisible();
  await expect(block.getByRole("button", { name: "Зберегти вправу" })).toHaveCount(0);
  await expect(rows).toHaveCount(10);
});

test("AC08 порожній день Богдана", async ({ page }) => {
  await openCard(page, "Богдан Мельник");

  await expect(page.getByText("План на цей день ще не складено")).toBeVisible();
  await expect(page.getByRole("button", { name: "Додати групу" }).last()).toBeVisible();
});

test("AC09 коди не видно в картці і вправі", async ({ page }) => {
  await openCard(page, "Анна Коваль");
  const block = bicepsBlock(page);

  await expect(page.getByRole("heading", { level: 1, name: "Анна Коваль" })).toBeVisible();
  await expect(block.getByText("згинання з гантелями")).toBeVisible();
  await expect(block.getByLabel("Підходи").first()).toHaveValue("3");
  await expect(block.getByLabel("Повтори").first()).toHaveValue("12");

  // Відкрита форма вправи теж без кодів.
  await block.getByRole("button", { name: "Додати вправу" }).click();

  const text = await page.locator("main").innerText();
  expect(text).not.toMatch(/v-[a-z]/);
  expect(text).not.toContain("001");
});

test("AC10 вага 0 або порожньо не зберігається", async ({ page }) => {
  await openCard(page, "Анна Коваль");
  const oldText = await weightButton(page).innerText();

  for (const value of ["0", ""]) {
    if (!(await page.getByPlaceholder("63.6").isVisible())) await weightButton(page).click();
    await page.getByPlaceholder("63.6").fill(value);
    await page.getByRole("button", { name: "Зберегти", exact: true }).click();

    await expect(page.getByText(/більшою за нуль/)).toBeVisible();
    await expect(weightButton(page)).toHaveText(oldText);
  }
});

const armButton = (page: Page) => page.getByRole("button", { name: /^Об’єм руки/ });

test("T11 об’єм руки 30 на дату, на кнопці сантиметри", async ({ page }) => {
  await openCard(page, "Анна Коваль");
  await expect(armButton(page)).toHaveText(/27\.5 см/);

  await armButton(page).click();
  // Дата в календарі: 15-те число поточного місяця (новіша за останній запис Анни).
  await page.locator(".grid-cols-7").getByRole("button", { name: "15", exact: true }).click();
  await page.getByPlaceholder("72").fill("30");
  await page.getByRole("button", { name: "Зберегти", exact: true }).click();

  await expect(armButton(page)).toHaveText(/30 см/);
  await expect(armButton(page)).not.toHaveText(/27\.5/);
});

import { expect, test, type Page } from "@playwright/test";
import { deflateSync } from "node:zlib";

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

// T18: рядок клієнта — одна кнопка з ім’ям і ціллю. «Відкрити картку» більше немає.
function clientButton(page: Page, name: string) {
  return clientRow(page, name).getByRole("button", { name: new RegExp(`^${name}`) });
}
const clientRows = (page: Page) => page.getByRole("list").first().getByRole("listitem");

async function openCard(page: Page, name: string) {
  await openClients(page);
  await clientButton(page, name).click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
}

// T18: у клієнта двоє дверей — «Дані клієнта» і «Тренування».
const door = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
async function openDoor(page: Page, name: "Дані клієнта" | "Тренування") {
  if ((await door(page, name).getAttribute("aria-expanded")) !== "true") await door(page, name).click();
  await expect(door(page, name)).toHaveAttribute("aria-expanded", "true");
}

function bicepsBlock(page: Page) {
  return page.locator("article").filter({ has: page.getByRole("heading", { level: 4, name: "біцепс", exact: true }) });
}

// Блок «Вага і розміри» на картці: поля зверху, під ними список записів.
const sizesBlock = (page: Page) =>
  page.locator("section").filter({ has: page.getByRole("heading", { name: "Вага і розміри" }) });
const visitRows = (page: Page) =>
  sizesBlock(page).getByRole("list", { name: "Попередні записи" }).getByRole("listitem");
const saveVisit = (page: Page) => sizesBlock(page).getByRole("button", { name: "Зберегти", exact: true });
// T17: «Вага і розміри» — кнопка з випадашкою. Спершу її розгорнути.
const sizesButton = (page: Page) => sizesBlock(page).getByRole("button", { name: /^Вага і розміри/ });
async function openSizes(page: Page) {
  await openDoor(page, "Дані клієнта");
  await sizesButton(page).click();
  await expect(sizesButton(page)).toHaveAttribute("aria-expanded", "true");
}

test("AC01 відкрити картку Анни і побачити план на понеділок", async ({ page }) => {
  await openCard(page, "Анна Коваль");
  await openDoor(page, "Тренування");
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
  const before = await clientRows(page).count();

  // Анкета «Додати клієнта» відкрита одразу (T18).
  await page.getByRole("button", { name: "Зберегти" }).click();

  await expect(page.getByText("Вкажіть ім’я клієнта.")).toBeVisible();
  await expect(clientRows(page)).toHaveCount(before);
});

test("AC03 підходи або повтори 0 не зберігаються", async ({ page }) => {
  await openCard(page, "Анна Коваль");
  await openDoor(page, "Тренування");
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
  const before = await clientRows(page).count();

  // Анкета «Додати клієнта» відкрита одразу (T18).
  await page.locator("form").getByLabel("Ім’я").fill("Ірина");
  await page.locator("form").getByRole("button", { name: "тримати форму" }).click();
  await page.getByRole("button", { name: "Зберегти" }).click();

  await expect(clientRows(page)).toHaveCount(before + 1);
  const row = clientRow(page, "Ірина");
  await expect(row.getByText("тримати форму")).toBeVisible();

  await clientButton(page, "Ірина").click();
  await expect(page.getByRole("heading", { level: 1, name: "Ірина" })).toBeVisible();
});

test("AC05 вага 63.6 на дату і графік без перезавантаження", async ({ page }) => {
  await openCard(page, "Анна Коваль");
  await openSizes(page);
  // Графік тепер усередині розділу «Вага і розміри».
  const points = sizesBlock(page).locator("svg circle");
  const pointsBefore = await points.count();
  const rowsBefore = await visitRows(page).count();

  // Позначка, яка зникне, якщо сторінка перезавантажиться.
  await page.evaluate(() => ((window as unknown as { __noReload: boolean }).__noReload = true));

  // Дата в полі — сьогоднішня. Такої дати в записах Анни немає.
  await sizesBlock(page).getByLabel("Вага, кг").fill("63.6");
  await saveVisit(page).click();

  await expect(visitRows(page)).toHaveCount(rowsBefore + 1);
  await expect(visitRows(page).first()).toContainText("63.6 кг");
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
  await openDoor(page, "Тренування");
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
  await openDoor(page, "Тренування");

  await expect(page.getByText("План на цей день ще не складено")).toBeVisible();
  await expect(page.getByRole("button", { name: "Додати групу" }).last()).toBeVisible();
});

test("AC09 коди не видно в картці і вправі", async ({ page }) => {
  await openCard(page, "Анна Коваль");
  await openDoor(page, "Тренування");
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
  await openSizes(page);
  const oldRows = await visitRows(page).allInnerTexts();

  for (const [value, message] of [
    ["0", /більшими за нуль/],
    ["", /Впишіть вагу клієнта/],
  ] as const) {
    await sizesBlock(page).getByLabel("Вага, кг").fill(value);
    await saveVisit(page).click();

    await expect(sizesBlock(page).getByRole("alert")).toHaveText(message);
    expect(await visitRows(page).allInnerTexts()).toEqual(oldRows);
  }
});

test("T11 об’єм руки 30 на дату, у рядку сантиметри", async ({ page }) => {
  await openCard(page, "Анна Коваль");
  await openSizes(page);
  await expect(visitRows(page).first()).toContainText("Об’єм руки 27.5 см");

  // Дата в полі — сьогоднішня, новіша за останній запис Анни.
  await sizesBlock(page).getByLabel("Вага, кг").fill("63");
  await sizesBlock(page).getByLabel("Об’єм руки, см").fill("30");
  await saveVisit(page).click();

  await expect(visitRows(page).first()).toContainText("Об’єм руки 30 см");
  await expect(visitRows(page).first()).not.toContainText("27.5");
});

test("AC16 вправа одним рядком з фото руху", async ({ page }) => {
  await openCard(page, "Анна Коваль");
  await openDoor(page, "Тренування");
  const row = bicepsBlock(page).locator("ol > li").first();

  const photo = row.getByRole("img", { name: "Малюнок руху: згинання з гантелями" });
  await expect(photo).toBeVisible();
  expect(await photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  await expect(row.getByText("згинання з гантелями")).toBeVisible();
  await expect(row.getByLabel("Підходи")).toHaveValue("3");
  await expect(row.getByLabel("Повтори")).toHaveValue("12");

  // Один рядок: назва і поля на одній висоті з фото, фото зліва.
  const p = await photo.boundingBox();
  for (const part of [row.getByText("згинання з гантелями"), row.getByLabel("Підходи"), row.getByLabel("Повтори")]) {
    const box = await part.boundingBox();
    expect(Math.abs(box!.y + box!.height / 2 - (p!.y + p!.height / 2))).toBeLessThan(12);
    expect(box!.x).toBeGreaterThan(p!.x);
  }

  // Редагування лишається.
  await row.getByLabel("Повтори").fill("15");
  await expect(row.getByLabel("Повтори")).toHaveValue("15");

  const text = await page.locator("main").innerText();
  expect(text).not.toMatch(/v-[a-z]/);
  expect(text).not.toContain("001");
});

test("AC17 своя назва без малюнка — рядок без фото", async ({ page }) => {
  await openCard(page, "Анна Коваль");
  await openDoor(page, "Тренування");
  const block = bicepsBlock(page);
  const rows = block.locator("ol > li");
  await expect(rows).toHaveCount(2);

  await block.getByRole("button", { name: "Додати вправу" }).click();
  await block.locator("select").selectOption({ label: "своя назва" });
  await block.locator("select + input").fill("Власна назва");
  await block.getByLabel("Підходи").last().fill("3");
  await block.getByLabel("Повтори").last().fill("10");
  await block.getByRole("button", { name: "Зберегти вправу" }).click();

  await expect(rows).toHaveCount(3);
  const row = rows.last();
  await expect(row.getByText("Власна назва")).toBeVisible();
  await expect(row.getByLabel("Підходи")).toHaveValue("3");
  await expect(row.getByLabel("Повтори")).toHaveValue("10");
  await expect(row.locator("img")).toHaveCount(0);
});

// ---- T16: вага і розміри ----

function isoDaysAgo(days: number) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const ukDay = (iso: string) =>
  new Intl.DateTimeFormat("uk-UA", { day: "numeric", month: "long", year: "numeric" }).format(
    new Date(`${iso}T12:00:00`),
  );
const resultBlock = (page: Page) => sizesBlock(page).getByRole("region", { name: "Результат" });
const weightChart = (page: Page) => sizesBlock(page).locator('svg[role="img"]');

test("AC22 Ірина: дата змінена після чисел — запис зберігається", async ({ page }) => {
  await openCard(page, "Ірина Шевченко");
  await openSizes(page);
  await sizesBlock(page).getByLabel("Вага, кг").fill("58.5");
  await sizesBlock(page).getByLabel("Талія, см").fill("68");
  const yesterday = isoDaysAgo(1);
  await sizesBlock(page).getByLabel("Дата").fill(yesterday);
  await saveVisit(page).click();

  await expect(visitRows(page)).toHaveCount(1);
  await expect(visitRows(page).first()).toContainText(ukDay(yesterday));
  await expect(visitRows(page).first()).toContainText("58.5 кг");
  await expect(visitRows(page).first()).toContainText("Талія 68 см");
  await expect(sizesBlock(page).getByRole("alert")).toHaveCount(0);
});

test("AC23 без ваги запис не зберігається, і це сказано прямо", async ({ page }) => {
  await openCard(page, "Ірина Шевченко");
  await openSizes(page);
  const kg = sizesBlock(page).getByLabel("Вага, кг");

  await sizesBlock(page).getByLabel("Талія, см").fill("68");
  await saveVisit(page).click();
  await expect(sizesBlock(page).getByRole("alert")).toHaveText(
    "Без ваги запис не зберігається, розміри теж. Впишіть вагу клієнта в кг.",
  );
  await expect(kg).toHaveAttribute("aria-invalid", "true");
  await expect(visitRows(page)).toHaveCount(0);

  await sizesBlock(page).getByLabel("Талія, см").fill("");
  await saveVisit(page).click();
  await expect(sizesBlock(page).getByRole("alert")).toHaveText(
    "Без ваги запис не зберігається. Впишіть вагу клієнта в кг.",
  );
  await expect(visitRows(page)).toHaveCount(0);
});

test("AC24 графік ваги невеликий і показує збережені точки", async ({ page }) => {
  await openCard(page, "Анна Коваль");
  await openSizes(page);
  const chart = weightChart(page);
  await expect(chart.locator("circle")).toHaveCount(4);
  expect((await chart.boundingBox())!.height).toBeLessThanOrEqual(120);

  await sizesBlock(page).getByLabel("Вага, кг").fill("63.1");
  await saveVisit(page).click();
  await expect(chart.locator("circle")).toHaveCount(5);
});

test("AC25 перший запис — старт", async ({ page }) => {
  await openCard(page, "Ірина Шевченко");
  await openSizes(page);
  await sizesBlock(page).getByLabel("Вага, кг").fill("58.5");
  await saveVisit(page).click();

  await expect(resultBlock(page)).toContainText("Старт. Це перший запис, порівнювати ще ні з чим.");
  await expect(visitRows(page).first()).toContainText("старт");
  await expect(resultBlock(page)).not.toContainText("−");
});

test("AC26 порівняння двох дат: рік і один день", async ({ page }) => {
  await openCard(page, "Анна Коваль");
  await openSizes(page);
  const result = resultBlock(page);

  await result.getByLabel("Від").selectOption("2026-11-10");
  await result.getByLabel("До").selectOption("2026-12-01");
  await expect(result).toContainText("66.4 → 63.6 кг (−2.8 кг)");
  await expect(result).toContainText("74 → 72 см (−2 см)");

  // Один день між записами.
  await sizesBlock(page).getByLabel("Дата").fill("2026-11-25");
  await sizesBlock(page).getByLabel("Вага, кг").fill("64");
  await saveVisit(page).click();
  await result.getByLabel("Від").selectOption("2026-11-24");
  await result.getByLabel("До").selectOption("2026-11-25");
  await expect(result).toContainText("64.2 → 64 кг (−0.2 кг)");
  // Талії на ці дати немає — її не порівнюємо.
  await expect(result).not.toContainText("Талія");
});

test("AC27 рік записів: список компактний, новіші зверху, перший — старт", async ({ page }) => {
  const weights = Array.from({ length: 365 }, (_, i) => ({
    date: isoDaysAgo(365 - i),
    kg: Math.round((80 - i * 0.02) * 10) / 10,
  }));
  await page.addInitScript((data) => {
    if (!localStorage.getItem("trener-kabinet-v8")) localStorage.setItem("trener-kabinet-v8", data);
  }, JSON.stringify([{ num: 1, name: "Рік записів", goal: "lose", weights, measures: [], sessions: [] }]));

  await openCard(page, "Рік записів");
  await openSizes(page);
  const list = sizesBlock(page).getByRole("list", { name: "Попередні записи" });
  await expect(visitRows(page)).toHaveCount(365);
  const viewport = page.viewportSize()!;
  expect((await list.boundingBox())!.height).toBeLessThan(viewport.height / 2);

  await expect(visitRows(page).first()).toContainText(ukDay(weights.at(-1)!.date));
  await expect(visitRows(page).last()).toContainText(ukDay(weights[0].date));
  await expect(visitRows(page).last()).toContainText("старт");
  await expect(weightChart(page).locator("circle")).toHaveCount(365);
});

// ---- T15: фото тіла ----

/** Однотонна картинка PNG заданого розміру — замість справжнього фото. */
function png(width: number, height: number): Buffer {
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (buf: Buffer) => {
    let c = 0xffffffff;
    for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const sum = Buffer.alloc(4);
    sum.writeUInt32BE(crc(body));
    return Buffer.concat([len, body, sum]);
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(width, 0);
  head.writeUInt32BE(height, 4);
  head[8] = 8; // 8 біт
  head[9] = 2; // RGB
  const row = Buffer.concat([Buffer.from([0]), Buffer.alloc(width * 3, 0x60)]);
  const pixels = Buffer.concat(Array.from({ length: height }, () => row));
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", head),
    chunk("IDAT", deflateSync(pixels)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const photoField = (page: Page) => sizesBlock(page).getByLabel("Фото тіла (можна не додавати)");
const addPhoto = (page: Page, width: number, height: number) =>
  photoField(page).setInputFiles({ name: "body.png", mimeType: "image/png", buffer: png(width, height) });
const naturalWidth = (img: ReturnType<Page["locator"]>) =>
  img.evaluate((el: HTMLImageElement) => (el.complete ? el.naturalWidth : 0));

test("AC18 фото тіла разом з вагою на сьогодні", async ({ page }) => {
  await openCard(page, "Анна Коваль");
  await openSizes(page);
  await sizesBlock(page).getByLabel("Вага, кг").fill("63.4");
  await addPhoto(page, 40, 20);
  await saveVisit(page).click();

  const row = visitRows(page).first();
  await expect(row).toContainText("63.4 кг");
  const photo = row.getByRole("img", { name: /^Фото тіла: / });
  await expect(photo).toHaveCount(1);
  await expect.poll(() => naturalWidth(photo)).toBe(40);
});

test("AC19 без фото вага зберігається, як раніше", async ({ page }) => {
  await openCard(page, "Богдан Мельник");
  await openSizes(page);
  await sizesBlock(page).getByLabel("Вага, кг").fill("77");
  await saveVisit(page).click();

  const row = visitRows(page).first();
  await expect(row).toContainText("77 кг");
  await expect(row.getByRole("img")).toHaveCount(0);
  await expect(sizesBlock(page).getByRole("alert")).toHaveCount(0);
});

test("AC20 нове фото на ту саму дату замінює старе", async ({ page }) => {
  await openCard(page, "Анна Коваль");
  await openSizes(page);
  const rowsBefore = await visitRows(page).count();
  await sizesBlock(page).getByLabel("Дата").fill("2026-12-01");
  await expect(sizesBlock(page).getByLabel("Вага, кг")).toHaveValue("63.6");

  await addPhoto(page, 40, 20);
  await saveVisit(page).click();
  const row = visitRows(page).filter({ hasText: ukDay("2026-12-01") });
  await expect.poll(() => naturalWidth(row.getByRole("img"))).toBe(40);
  await expect(sizesBlock(page).getByText("На цю дату вже є фото. Нове замінить старе.")).toBeVisible();

  await addPhoto(page, 20, 40);
  await saveVisit(page).click();
  await expect(row.getByRole("img")).toHaveCount(1);
  await expect.poll(() => naturalWidth(row.getByRole("img"))).toBe(20);
  await expect(visitRows(page)).toHaveCount(rowsBefore);
});

test("AC21 фото на майбутню дату не зберігається", async ({ page }) => {
  await openCard(page, "Анна Коваль");
  await openSizes(page);
  const oldRows = await visitRows(page).allInnerTexts();

  await sizesBlock(page).getByLabel("Дата").fill(isoDaysAgo(-1));
  await sizesBlock(page).getByLabel("Вага, кг").fill("63");
  await addPhoto(page, 40, 20);
  await saveVisit(page).click();

  await expect(sizesBlock(page).getByRole("alert")).toHaveText("Дата не може бути з майбутнього.");
  expect(await visitRows(page).allInnerTexts()).toEqual(oldRows);
  await expect(sizesBlock(page).getByRole("list", { name: "Попередні записи" }).getByRole("img")).toHaveCount(0);
});

// ---- T17: «Вага і розміри» однією кнопкою ----

test("AC28 «Вага і розміри» згорнуті в кнопку з датою", async ({ page }) => {
  await openCard(page, "Анна Коваль");
  await openDoor(page, "Дані клієнта");
  const button = sizesButton(page);

  await expect(button).toHaveAttribute("aria-expanded", "false");
  await expect(button).toContainText(ukDay(isoDaysAgo(0)));
  await expect(sizesBlock(page).getByLabel("Вага, кг")).toHaveCount(0);
  await expect(sizesBlock(page).getByLabel("Фото тіла (можна не додавати)")).toHaveCount(0);
  await expect(sizesBlock(page).getByRole("list", { name: "Попередні записи" })).toHaveCount(0);
  await expect(sizesBlock(page).getByRole("region", { name: "Результат" })).toHaveCount(0);
  await expect(sizesBlock(page).locator("svg")).toHaveCount(0);
  // Окремого блоку графіка на картці немає.
  await expect(page.getByText("Графік ваги")).toHaveCount(0);
});

test("AC29 розгорнута кнопка: усе по черзі, дата на кнопці йде за полем", async ({ page }) => {
  await openCard(page, "Анна Коваль");
  await openSizes(page);
  const block = sizesBlock(page);

  const parts = [
    block.getByLabel("Дата"),
    block.getByLabel("Вага, кг"),
    block.getByLabel("Об’єм руки, см"),
    block.getByLabel("Об’єм грудей, см"),
    block.getByText("Фото тіла (можна не додавати)"),
    saveVisit(page),
    block.getByRole("region", { name: "Графік ваги" }),
    block.getByRole("region", { name: "Результат" }),
    block.getByRole("list", { name: "Попередні записи" }),
  ];
  let lastY = -1;
  for (const part of parts) {
    const y = (await part.boundingBox())!.y;
    expect(y).toBeGreaterThan(lastY);
    lastY = y;
  }
  await expect(weightChart(page).locator("circle")).toHaveCount(4);

  // Календар — це поле дати з датою кнопки, без окремого вікна.
  await expect(block.getByLabel("Дата")).toHaveAttribute("type", "date");
  await expect(block.getByLabel("Дата")).toHaveValue(isoDaysAgo(0));
  await expect(block.getByLabel("Дата")).toHaveAttribute("max", isoDaysAgo(0));
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await block.getByLabel("Дата").fill("2026-11-20");
  await expect(sizesButton(page)).toContainText(ukDay("2026-11-20"));

  await sizesButton(page).click();
  await expect(sizesButton(page)).toHaveAttribute("aria-expanded", "false");
  await expect(block.getByLabel("Вага, кг")).toHaveCount(0);
  await expect(sizesButton(page)).toContainText(ukDay("2026-11-20"));
});

test("AC30 майбутня дата з кнопки не зберігається", async ({ page }) => {
  await openCard(page, "Анна Коваль");
  await openSizes(page);
  const oldRows = await visitRows(page).allInnerTexts();
  const points = await weightChart(page).locator("circle").count();

  await sizesBlock(page).getByLabel("Дата").fill(isoDaysAgo(-1));
  await sizesBlock(page).getByLabel("Вага, кг").fill("63");
  await saveVisit(page).click();

  await expect(sizesBlock(page).getByRole("alert")).toHaveText("Дата не може бути з майбутнього.");
  expect(await visitRows(page).allInnerTexts()).toEqual(oldRows);
  await expect(weightChart(page).locator("circle")).toHaveCount(points);
});

// ---- T18: один список, анкета відкрита, двоє дверей ----

const addForm = (page: Page) => page.locator("form");

test("AC31 рядок клієнта — одна кнопка з ім’ям і ціллю", async ({ page }) => {
  await openClients(page);
  const row = clientRow(page, "Анна Коваль");

  await expect(page.getByRole("button", { name: "Відкрити картку" })).toHaveCount(0);
  await expect(row.getByRole("button")).toHaveCount(2);
  await expect(clientButton(page, "Анна Коваль")).toContainText("Анна Коваль");
  await expect(clientButton(page, "Анна Коваль")).toContainText("схуднути");
  await expect(row.getByRole("button", { name: "Видалити" })).toBeVisible();

  await clientButton(page, "Анна Коваль").click();
  await expect(page.getByRole("heading", { level: 1, name: "Анна Коваль" })).toBeVisible();
});

test("AC32 двоє дверей, відкриті лише одні", async ({ page }) => {
  await openCard(page, "Анна Коваль");
  const data = door(page, "Дані клієнта");
  const training = door(page, "Тренування");

  await expect(data).toHaveAttribute("aria-expanded", "false");
  await expect(training).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("button", { name: /^Вага і розміри/ })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /понеділок/ })).toHaveCount(0);

  await data.click();
  await expect(page.getByRole("combobox").filter({ hasText: "схуднути" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Вага і розміри/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /понеділок/ })).toHaveCount(0);

  await training.click();
  await expect(training).toHaveAttribute("aria-expanded", "true");
  await expect(data).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("button", { name: /понеділок/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Вага і розміри/ })).toHaveCount(0);
});

test("AC33 анкета «Додати клієнта» відкрита одразу", async ({ page }) => {
  await openClients(page);
  const form = addForm(page);

  await expect(page.getByRole("heading", { name: "Додати клієнта" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Додати клієнта" })).toHaveCount(0);
  await expect(form.getByLabel("Ім’я")).toBeVisible();
  await expect(form.getByRole("button", { name: "схуднути" })).toBeVisible();
  await expect(form.getByLabel("Дата")).toHaveValue(isoDaysAgo(0));
  await expect(form.getByLabel("Вага, кг")).toBeVisible();
  for (const label of ["Об’єм руки, см", "Об’єм ноги, см", "Талія, см", "Плечі, см", "Об’єм грудей, см"]) {
    await expect(form.getByLabel(label)).toBeVisible();
  }
  await expect(form.getByRole("button", { name: "Зберегти" })).toBeVisible();
});

test("AC34 новий клієнт з вагою і розмірами", async ({ page }) => {
  await openClients(page);
  const form = addForm(page);
  await form.getByLabel("Ім’я").fill("Олена Новак");
  await form.getByRole("button", { name: "набрати масу" }).click();
  await form.getByLabel("Вага, кг").fill("61.2");
  await form.getByLabel("Талія, см").fill("70");
  await form.getByRole("button", { name: "Зберегти" }).click();

  await expect(clientButton(page, "Олена Новак")).toContainText("набрати масу");
  await expect(form.getByLabel("Ім’я")).toHaveValue("");
  await expect(form.getByLabel("Вага, кг")).toHaveValue("");

  await clientButton(page, "Олена Новак").click();
  await openSizes(page);
  await expect(visitRows(page)).toHaveCount(1);
  await expect(visitRows(page).first()).toContainText(ukDay(isoDaysAgo(0)));
  await expect(visitRows(page).first()).toContainText("61.2 кг");
  await expect(visitRows(page).first()).toContainText("Талія 70 см");
  await expect(visitRows(page).first()).toContainText("старт");
});

test("AC35 новий клієнт без ваги — клієнт є, виміру немає", async ({ page }) => {
  await openClients(page);
  const form = addForm(page);
  await form.getByLabel("Ім’я").fill("Павло Ткач");
  await form.getByLabel("Талія, см").fill("80");
  await form.getByRole("button", { name: "Зберегти" }).click();

  await expect(page.getByText("Клієнта додано. Вимір без ваги не збережено.")).toBeVisible();
  await clientButton(page, "Павло Ткач").click();
  await openSizes(page);
  await expect(visitRows(page)).toHaveCount(0);
  await expect(sizesBlock(page).getByText("Записів ще немає.")).toBeVisible();
});

test("AC36 нуль і майбутня дата в анкеті не зберігаються", async ({ page }) => {
  await openClients(page);
  const form = addForm(page);
  const before = await clientRows(page).count();
  await form.getByLabel("Ім’я").fill("Марта");

  await form.getByLabel("Вага, кг").fill("0");
  await form.getByRole("button", { name: "Зберегти" }).click();
  await expect(form.getByRole("alert")).toHaveText("Вага і розміри мають бути більшими за нуль.");
  await expect(clientRows(page)).toHaveCount(before);

  await form.getByLabel("Вага, кг").fill("60");
  await form.getByLabel("Дата").fill(isoDaysAgo(-1));
  await form.getByRole("button", { name: "Зберегти" }).click();
  await expect(form.getByRole("alert")).toHaveText("Дата не може бути з майбутнього.");
  await expect(clientRows(page)).toHaveCount(before);
  await expect(page.getByText("Марта", { exact: true })).toHaveCount(0);
  await expect(form.getByLabel("Ім’я")).toHaveValue("Марта");
  await expect(form.getByLabel("Вага, кг")).toHaveValue("60");
});

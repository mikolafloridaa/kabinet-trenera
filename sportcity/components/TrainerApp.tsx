"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import ExercisePic from "@/components/ExercisePic";
import { bodyPhotos, deleteBodyPhotos, putBodyPhoto, shrinkPhoto } from "@/lib/photos";
import MusclePic from "@/components/MusclePic";
import { OutlineButton, PrimaryButton } from "@/components/ui/Buttons";
import { LANG_LABEL } from "@/lib/i18n";
import { copy } from "@/lib/ui";
import {
  CATALOG,
  GOAL_IDS,
  GROUPS,
  LANGS,
  LANG_KEY,
  MEASURES,
  MUSCLES_OF,
  STORAGE_KEY,
  type Client,
  type GoalId,
  type GroupPlan,
  type Lang,
  type MeasureKey,
  type MuscleBlock,
  type MuscleGroup,
  type MuscleId,
  type Sizes,
  type VisitDiff,
  type VisitError,
  type VisitForm,
  type VisitRow,
  changeVisitDate,
  formatDay,
  latestSessionDate,
  normalizeClient,
  mondayOf,
  nextClientNum,
  parseIso,
  checkNewClient,
  emptyVisitForm,
  parseVisit,
  saveVisit,
  seedClients,
  sessionOf,
  toIso,
  uid,
  visitDiff,
  visitForm,
  visitRows,
  weekDates,
  weekdayIndex,
} from "@/lib/trainer";

type Screen = "login" | "home" | "list" | "card";
const MAX = 10;
const CUSTOM = "__custom";
const SERVER_CLIENTS = seedClients();

function listenBrowser(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

let langRaw: string | null | undefined;
let langCache: Lang = "uk";

function readLang(): Lang {
  try {
    const raw = localStorage.getItem(LANG_KEY);
    if (raw === langRaw) return langCache;
    langRaw = raw;
    langCache = raw && LANGS.includes(raw as Lang) ? (raw as Lang) : "uk";
    return langCache;
  } catch {
    return langCache;
  }
}

let clientRaw: string | null | undefined;
let clientCache: Client[] = SERVER_CLIENTS;

function readClients(): Client[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === clientRaw) return clientCache;
    clientRaw = raw;
    if (!raw) {
      clientCache = SERVER_CLIENTS;
      return clientCache;
    }
    const parsed = JSON.parse(raw) as Client[];
    clientCache =
      Array.isArray(parsed) && parsed.length ? parsed.map(normalizeClient) : SERVER_CLIENTS;
    return clientCache;
  } catch {
    return clientCache;
  }
}

export default function TrainerApp() {
  const storedLang = useSyncExternalStore(listenBrowser, readLang, () => "uk" as Lang);
  const storedClients = useSyncExternalStore(listenBrowser, readClients, () => SERVER_CLIENTS);
  const [chosenLang, setChosenLang] = useState<Lang | null>(null);
  const [chosenClients, setChosenClients] = useState<Client[] | null>(null);
  const lang = chosenLang ?? storedLang;
  const clients = chosenClients ?? storedClients;
  const [screen, setScreen] = useState<Screen>("login");
  const [openNum, setOpenNum] = useState<number | null>(null);
  const [newName, setNewName] = useState("");
  const [newGoal, setNewGoal] = useState<GoalId>("keep");
  const [newVisit, setNewVisit] = useState<VisitForm>(() => emptyVisitForm(toIso(new Date())));
  const [formError, setFormError] = useState("");
  // Двоє дверей клієнта: відкриті лише одні або жодні.
  const [door, setDoor] = useState<"data" | "training" | null>(null);
  const [notice, setNotice] = useState("");
  const [trainDate, setTrainDate] = useState(toIso(new Date()));

  const t = copy(lang);

  function setLang(next: Lang) {
    setChosenLang(next);
  }

  function setClients(action: Client[] | ((prev: Client[]) => Client[])) {
    setChosenClients((prev) => {
      const base = prev ?? readClients();
      return typeof action === "function" ? action(base) : action;
    });
  }

  useEffect(() => {
    if (chosenLang === null && chosenClients === null) return;
    try {
      localStorage.setItem(LANG_KEY, chosenLang ?? readLang());
      localStorage.setItem(STORAGE_KEY, JSON.stringify(chosenClients ?? readClients()));
    } catch {
      /* демо */
    }
  }, [chosenLang, chosenClients]);

  const client = clients.find((item) => item.num === openNum) ?? null;

  function patch(num: number, fn: (c: Client) => Client) {
    setClients((prev) => prev.map((c) => (c.num === num ? fn(c) : c)));
  }

  function flash(text: string) {
    setNotice(text);
    window.setTimeout(() => setNotice(""), 2000);
  }

  if (screen === "login") {
    return (
      <Shell>
        <LangBar lang={lang} onLang={setLang} />
        <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-brand">{t.brand}</p>
        <h1 className="mt-2 text-3xl font-bold leading-tight">{t.title}</h1>
        <p className="mt-3 text-muted">{t.subtitle}</p>
        <PrimaryButton className="mt-8" onClick={() => setScreen("home")}>
          {t.login}
        </PrimaryButton>
        <p className="mt-3 text-center text-sm text-muted">{t.demo}</p>
      </Shell>
    );
  }

  if (screen === "home") {
    return (
      <Shell>
        <LangBar lang={lang} onLang={setLang} />
        <header className="mt-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-muted">{t.trainer}</p>
            <h1 className="text-2xl font-bold">Олег Бондар</h1>
          </div>
          <button
            className="rounded-2xl border border-line bg-white px-4 py-2.5 font-semibold"
            onClick={() => setScreen("login")}
          >
            {t.logout}
          </button>
        </header>
        <button
          className="mt-8 w-full rounded-2xl bg-brand py-4 text-lg font-semibold text-white"
          onClick={() => setScreen("list")}
        >
          {t.clients}
        </button>
      </Shell>
    );
  }

  if (screen === "list") {
    return (
      <Shell>
        <LangBar lang={lang} onLang={setLang} />
        {notice ? <Banner>{notice}</Banner> : null}
        <button
          className="mt-3 rounded-2xl border border-line bg-white px-4 py-2.5 font-semibold"
          onClick={() => setScreen("home")}
        >
          ← {t.back}
        </button>
        <h1 className="mt-4 text-2xl font-bold">{t.clients}</h1>
        <ul className="mt-4 space-y-2">
          {clients.map((item) => (
            <li key={item.num} className="flex items-stretch gap-2">
              {/* Рядок клієнта — одна кнопка: ім’я і ціль. */}
              <button
                className="min-w-0 flex-1 rounded-2xl border border-line bg-white px-4 py-3 text-left"
                onClick={() => {
                  setOpenNum(item.num);
                  setDoor(null);
                  setTrainDate(latestSessionDate(item) ?? toIso(new Date()));
                  setScreen("card");
                }}
              >
                <span className="block truncate text-lg font-semibold">{item.name}</span>
                <span className="block text-sm text-muted">{t.goals[item.goal]}</span>
              </button>
              <button
                className="shrink-0 rounded-2xl border border-line bg-white px-3 text-sm font-semibold text-warn"
                onClick={() => {
                  if (!window.confirm(t.confirmDelete)) return;
                  setClients((prev) => prev.filter((row) => row.num !== item.num));
                  // Номер може дістатись новому клієнту — чужі фото йому не потрібні.
                  deleteBodyPhotos(item.num).catch(() => {});
                  flash(t.deleted);
                }}
              >
                {t.deleteClient}
              </button>
            </li>
          ))}
        </ul>

        {/* Анкета «Додати клієнта» завжди відкрита. */}
        <section aria-labelledby="add-client" className="mt-6">
          <h2 id="add-client" className="text-xl font-bold">
            {t.addClient}
          </h2>
          {/* noValidate: замість підказки браузера — наш зрозумілий текст помилки. */}
          <form
            noValidate
            className="mt-3 rounded-2xl border border-line bg-white p-4"
            onSubmit={(event) => {
              event.preventDefault();
              const today = toIso(new Date());
              const check = checkNewClient(newName, newVisit, today);
              if (!check.ok) {
                setFormError(t[check.error]);
                return;
              }
              setClients((prev) => {
                const fresh: Client = {
                  num: nextClientNum(prev),
                  name: check.name,
                  goal: newGoal,
                  weights: [],
                  measures: [],
                  sessions: [],
                };
                const v = check.visit;
                return [v ? saveVisit(fresh, v.date, v.kg, v.sizes) : fresh, ...prev];
              });
              setFormError("");
              setNewName("");
              setNewGoal("keep");
              setNewVisit(emptyVisitForm(today));
              flash(check.droppedSizes ? t.addedNoVisit : t.added);
            }}
          >
            <p className="text-sm text-muted">{t.anketaHint}</p>
            <label className="mt-3 block text-sm font-medium">
              {t.name}
              <input
                className="mt-1 w-full rounded-2xl border border-line bg-white px-3.5 py-3 font-normal"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
            </label>
            <p className="mt-3 text-sm font-medium">{t.goal}</p>
            <div className="mt-2 grid gap-2">
              {GOAL_IDS.map((goal) => (
                <button
                  key={goal}
                  type="button"
                  className={
                    newGoal === goal
                      ? "rounded-2xl border border-brand bg-soft py-3 font-semibold text-brand-2"
                      : "rounded-2xl border border-line bg-white py-3 font-semibold"
                  }
                  onClick={() => setNewGoal(goal)}
                >
                  {t.goals[goal]}
                </button>
              ))}
            </div>
            <label className="mt-3 block text-sm">
              <span className="text-muted">{t.dateLabel}</span>
              <input
                type="date"
                className="mt-1 w-full rounded-2xl border border-line bg-white px-3.5 py-3"
                max={toIso(new Date())}
                value={newVisit.date}
                onChange={(e) => setNewVisit({ ...newVisit, date: e.target.value })}
              />
            </label>
            <label className="mt-2 block text-sm">
              <span className="text-muted">
                {t.weight}, {t.kg}
              </span>
              <input
                className="mt-1 w-full rounded-2xl border border-line bg-white px-3.5 py-3"
                inputMode="decimal"
                value={newVisit.kg}
                onChange={(e) => setNewVisit({ ...newVisit, kg: e.target.value })}
              />
            </label>
            {MEASURES.map((key) => (
              <label key={key} className="mt-2 block text-sm">
                <span className="text-muted">
                  {t.measures[key]}, {t.cm}
                </span>
                <input
                  className="mt-1 w-full rounded-2xl border border-line bg-white px-3.5 py-3"
                  inputMode="decimal"
                  value={newVisit.sizes[key]}
                  onChange={(e) =>
                    setNewVisit({ ...newVisit, sizes: { ...newVisit.sizes, [key]: e.target.value } })
                  }
                />
              </label>
            ))}
            {formError ? (
              <p role="alert" className="mt-3 text-sm text-warn">
                {formError}
              </p>
            ) : null}
            <PrimaryButton className="mt-4" type="submit">
              {t.save}
            </PrimaryButton>
          </form>
        </section>
      </Shell>
    );
  }

  if (!client) {
    return (
      <Shell>
        <PrimaryButton onClick={() => setScreen("list")}>{t.clients}</PrimaryButton>
      </Shell>
    );
  }

  // Тут клієнт точно є: копія потрібна, щоб функції нижче теж це знали.
  const openClient: Client = client;
  const monday = mondayOf(trainDate);
  const week = weekDates(monday);
  const groups = sessionOf(client, trainDate).groups;

  function saveSession(next: GroupPlan[]) {
    patch(openClient.num, (c) => {
      const rest = c.sessions.filter((s) => s.date !== trainDate);
      return {
        ...c,
        sessions: next.length ? [...rest, { date: trainDate, groups: next }] : rest,
      };
    });
  }

  return (
    <Shell>
      <LangBar lang={lang} onLang={setLang} />
      {notice ? <Banner>{notice}</Banner> : null}
      <OutlineButton
        className="mt-3"
        onClick={() => {
          setScreen("list");
          setOpenNum(null);
        }}
      >
        ← {t.clients}
      </OutlineButton>
      <p className="mt-4 text-sm text-muted">{t.card}</p>
      <h1 className="text-2xl font-bold">{client.name}</h1>

      {/* Двоє дверей: відкриті лише одні. */}
      <div className="mt-4 grid grid-cols-2 gap-2">
        <DoorButton open={door === "data"} controls="door-data" onClick={() => setDoor(door === "data" ? null : "data")}>
          {t.clientData}
        </DoorButton>
        <DoorButton
          open={door === "training"}
          controls="door-training"
          onClick={() => setDoor(door === "training" ? null : "training")}
        >
          {t.training}
        </DoorButton>
      </div>

      {door === "data" ? (
        <div id="door-data">
          <div className="mt-4 rounded-2xl border border-line bg-white p-4">
            <p className="text-sm font-medium">{t.goal}</p>
            <p className="mt-1 text-sm text-muted">{t.anketaHint}</p>
            <select
              className="w-full rounded-2xl border border-line bg-white px-3.5 py-3 mt-2"
              value={client.goal}
              onChange={(e) => patch(client.num, (c) => ({ ...c, goal: e.target.value as GoalId }))}
            >
              {GOAL_IDS.map((g) => (
                <option key={g} value={g}>
                  {t.goals[g]}
                </option>
              ))}
            </select>
          </div>

          <WeightSizes
            key={client.num}
            client={client}
            lang={lang}
            onSave={(date, kg, sizes) => patch(openClient.num, (c) => saveVisit(c, date, kg, sizes))}
          />
        </div>
      ) : null}

      {door === "training" ? (
        <section id="door-training" aria-label={t.training} className="mt-4">
          <p className="text-sm text-muted">{t.planHint}</p>
          <div className="mt-3 flex gap-2">
            <OutlineButton className="flex-1" onClick={() => shiftWeek(-7, monday, trainDate, setTrainDate)}>
              ←
            </OutlineButton>
            <OutlineButton className="flex-1" onClick={() => shiftWeek(7, monday, trainDate, setTrainDate)}>
              →
            </OutlineButton>
          </div>
          <div className="-mx-1 mt-3 flex gap-2 overflow-x-auto pb-2">
            {week.map((iso, i) => (
              <button
                key={iso}
                className={
                  iso === trainDate
                    ? "shrink-0 rounded-2xl bg-brand px-3 py-2 text-left text-sm font-semibold text-white"
                    : "shrink-0 rounded-2xl border border-line bg-white px-3 py-2 text-left text-sm font-semibold"
                }
                onClick={() => setTrainDate(iso)}
              >
                <span className="block">{t.days[i]}</span>
                <span className="block text-xs opacity-80">
                  {iso.slice(8)}.{iso.slice(5, 7)}
                </span>
              </button>
            ))}
          </div>
          <DayPlan t={t} groups={groups} onChange={saveSession} onFlash={flash} />
        </section>
      ) : null}
    </Shell>
  );
}

function DayPlan({
  t,
  groups,
  onChange,
  onFlash,
}: {
  t: ReturnType<typeof copy>;
  groups: GroupPlan[];
  onChange: (g: GroupPlan[]) => void;
  onFlash: (s: string) => void;
}) {
  const [pickG, setPickG] = useState(false);

  function addGroup(group: MuscleGroup) {
    onChange([...groups, { id: uid("g"), group, blocks: [] }]);
    setPickG(false);
    onFlash(t.blockAdded);
  }

  const rows = groups.flatMap((g) => g.blocks.flatMap((b) => b.exercises));
  const doneN = rows.filter((ex) => ex.done).length;

  function moveG(i: number, dir: -1 | 1) {
    const n = i + dir;
    if (n < 0 || n >= groups.length) return;
    const copyG = [...groups];
    const [item] = copyG.splice(i, 1);
    copyG.splice(n, 0, item);
    onChange(copyG);
  }

  return (
    <div className="mt-4">
      <PrimaryButton onClick={() => setPickG((v) => !v)}>{t.addGroup}</PrimaryButton>
      {pickG ? (
        <div className="mt-3 grid grid-cols-2 gap-2">
          {GROUPS.map((g) => (
            <button
              key={g}
              className="flex items-center gap-2 rounded-2xl border border-line bg-white p-2 text-left font-semibold"
              onClick={() => addGroup(g)}
            >
              <MusclePic group={g} />
              {t.groups[g]}
            </button>
          ))}
        </div>
      ) : null}
      {rows.length > 0 ? (
        <p className="mt-3 text-sm font-semibold">
          {t.doneCount}: {doneN} / {rows.length}
        </p>
      ) : null}
      {groups.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-line bg-white p-5 text-center">
          <p className="font-medium">{t.emptyPlan}</p>
          <p className="mt-1 text-sm text-muted">{t.emptyHint}</p>
          <PrimaryButton className="mt-4" onClick={() => setPickG(true)}>
            {t.addGroup}
          </PrimaryButton>
        </div>
      ) : (
        <ul className="mt-4 space-y-4">
          {groups.map((g, i) => (
            <li key={g.id} className="rounded-2xl border border-line bg-white p-4">
              <div className="flex items-start gap-3">
                <MusclePic group={g.group} />
                <h3 className="flex-1 text-lg font-semibold capitalize">{t.groups[g.group]}</h3>
                <Icon disabled={i === 0} onClick={() => moveG(i, -1)}>
                  ↑
                </Icon>
                <Icon disabled={i === groups.length - 1} onClick={() => moveG(i, 1)}>
                  ↓
                </Icon>
                <Icon onClick={() => onChange(groups.filter((x) => x.id !== g.id))}>×</Icon>
              </div>
              <GroupBlocks
                t={t}
                plan={g}
                onUpdate={(next) => onChange(groups.map((x) => (x.id === next.id ? next : x)))}
                onFlash={onFlash}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function GroupBlocks({
  t,
  plan,
  onUpdate,
  onFlash,
}: {
  t: ReturnType<typeof copy>;
  plan: GroupPlan;
  onUpdate: (g: GroupPlan) => void;
  onFlash: (s: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const options = MUSCLES_OF[plan.group];

  function addMuscle(muscle: MuscleId) {
    onUpdate({
      ...plan,
      blocks: [...plan.blocks, { id: uid("b"), muscle, exercises: [] }],
    });
    setOpen(false);
    onFlash(t.blockAdded);
  }

  return (
    <div className="mt-3">
      <OutlineButton className="w-full" onClick={() => setOpen((v) => !v)}>
        {t.addMuscle}
      </OutlineButton>
      {open ? (
        <div className="mt-2 grid gap-2">
          {options.map((m) => (
            <button key={m} className="rounded-2xl border border-line bg-white py-3 font-semibold capitalize" onClick={() => addMuscle(m)}>
              {t.muscles[m]}
            </button>
          ))}
        </div>
      ) : null}
      {plan.blocks.length === 0 ? (
        <p className="mt-3 text-sm text-muted">{t.emptyGroup}</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {plan.blocks.map((b, i) => (
            <li key={b.id}>
              <BlockCard
                t={t}
                block={b}
                onUpdate={(next) =>
                  onUpdate({
                    ...plan,
                    blocks: plan.blocks.map((x) => (x.id === next.id ? next : x)),
                  })
                }
                onRemove={() =>
                  onUpdate({ ...plan, blocks: plan.blocks.filter((x) => x.id !== b.id) })
                }
                onMove={(dir) => {
                  const n = i + dir;
                  if (n < 0 || n >= plan.blocks.length) return;
                  const next = [...plan.blocks];
                  const [row] = next.splice(i, 1);
                  next.splice(n, 0, row);
                  onUpdate({ ...plan, blocks: next });
                }}
                canUp={i > 0}
                canDown={i < plan.blocks.length - 1}
                onFlash={onFlash}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function BlockCard({
  t,
  block,
  onUpdate,
  onRemove,
  onMove,
  canUp,
  canDown,
  onFlash,
}: {
  t: ReturnType<typeof copy>;
  block: MuscleBlock;
  onUpdate: (b: MuscleBlock) => void;
  onRemove: () => void;
  onMove: (dir: -1 | 1) => void;
  canUp: boolean;
  canDown: boolean;
  onFlash: (s: string) => void;
}) {
  const catalog = useMemo(
    () => CATALOG.filter((x) => x.muscle === block.muscle),
    [block.muscle],
  );
  const [form, setForm] = useState(false);
  const [picked, setPicked] = useState(catalog[0]?.id ?? CUSTOM);
  const [custom, setCustom] = useState("");
  const [sets, setSets] = useState("3");
  const [reps, setReps] = useState("10");
  const [error, setError] = useState("");

  function addEx() {
    if (block.exercises.length >= MAX) {
      setError(t.maxTen);
      return;
    }
    const isCustom = picked === CUSTOM;
    const item = catalog.find((x) => x.id === picked);
    const name = isCustom ? custom.trim() : "";
    const setCount = Number(sets);
    const repCount = Number(reps);
    if (isCustom ? !name : !item) {
      setError(t.needExercise);
      return;
    }
    if (!Number.isFinite(setCount) || setCount <= 0) {
      setError(t.needSets);
      return;
    }
    if (!Number.isFinite(repCount) || repCount <= 0) {
      setError(t.needReps);
      return;
    }
    onUpdate({
      ...block,
      exercises: [
        ...block.exercises,
        {
          id: uid("e"),
          catalogId: isCustom ? uid("v") : item!.id,
          num: isCustom ? 900 + block.exercises.length : item!.num,
          name: isCustom ? name : undefined,
          sets: setCount,
          reps: repCount,
          done: false,
        },
      ],
    });
    setError("");
    setForm(false);
    setCustom("");
    setSets("3");
    setReps("10");
    onFlash(t.exAdded);
  }

  function move(i: number, dir: -1 | 1) {
    const n = i + dir;
    if (n < 0 || n >= block.exercises.length) return;
    const next = [...block.exercises];
    const [row] = next.splice(i, 1);
    next.splice(n, 0, row);
    onUpdate({ ...block, exercises: next });
  }

  return (
    <article className="rounded-xl bg-paper p-3">
      <div className="flex items-center justify-between gap-2">
        <h4 className="flex-1 font-semibold capitalize">{t.muscles[block.muscle]}</h4>
        <Icon disabled={!canUp} onClick={() => onMove(-1)}>
          ↑
        </Icon>
        <Icon disabled={!canDown} onClick={() => onMove(1)}>
          ↓
        </Icon>
        <Icon onClick={onRemove}>×</Icon>
      </div>
      {(block.exercises ?? []).length === 0 ? (
        <p className="mt-2 text-sm text-muted">{t.noExercises}</p>
      ) : (
        <ol className="mt-2 space-y-2">
          {(block.exercises ?? []).map((ex, i) => (
            <li key={ex.id} className="flex items-center gap-1.5 rounded-xl bg-white p-2">
              <ExercisePic
                catalogId={ex.catalogId}
                alt={`${t.movePhoto}: ${ex.name ?? t.exercises[ex.catalogId] ?? t.nameLabel}`}
              />
              <span className="min-w-0 flex-1 hyphens-auto break-words text-sm font-medium leading-tight">
                {ex.name ?? t.exercises[ex.catalogId] ?? t.nameLabel}
              </span>
              <input
                aria-label={t.sets}
                title={t.sets}
                className="w-8 shrink-0 rounded-lg border border-line py-1 text-center"
                inputMode="numeric"
                value={ex.sets}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  if (!Number.isFinite(n) || n <= 0) {
                    setError(t.needSets);
                    return;
                  }
                  setError("");
                  onUpdate({
                    ...block,
                    exercises: block.exercises.map((x) =>
                      x.id === ex.id ? { ...x, sets: n } : x,
                    ),
                  });
                }}
              />
              <span className="text-xs text-muted" aria-hidden>
                ×
              </span>
              <input
                aria-label={t.reps}
                title={t.reps}
                className="w-8 shrink-0 rounded-lg border border-line py-1 text-center"
                inputMode="numeric"
                value={ex.reps}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  if (!Number.isFinite(n) || n <= 0) {
                    setError(t.needReps);
                    return;
                  }
                  setError("");
                  onUpdate({
                    ...block,
                    exercises: block.exercises.map((x) =>
                      x.id === ex.id ? { ...x, reps: n } : x,
                    ),
                  });
                }}
              />
              <span className="grid shrink-0 grid-cols-2 gap-0.5">
                <SmallIcon label="↑" disabled={i === 0} onClick={() => move(i, -1)} />
                <span className="flex h-6 w-7 items-center justify-center">
                  <input
                    type="checkbox"
                    aria-label={t.doneLabel}
                    title={t.doneLabel}
                    className="h-4 w-4"
                    checked={ex.done}
                    onChange={() =>
                      onUpdate({
                        ...block,
                        exercises: block.exercises.map((x) =>
                          x.id === ex.id ? { ...x, done: !x.done } : x,
                        ),
                      })
                    }
                  />
                </span>
                <SmallIcon
                  label="↓"
                  disabled={i === block.exercises.length - 1}
                  onClick={() => move(i, 1)}
                />
                <SmallIcon
                  label="×"
                  onClick={() =>
                    onUpdate({
                      ...block,
                      exercises: block.exercises.filter((x) => x.id !== ex.id),
                    })
                  }
                />
              </span>
            </li>
          ))}
        </ol>
      )}
      <OutlineButton
        className="mt-3 w-full"
        onClick={() => {
          if (block.exercises.length >= MAX) {
            setError(t.maxTen);
            return;
          }
          setError("");
          setForm(true);
        }}
      >
        {t.addExercise}
      </OutlineButton>
      {form ? (
        <div className="mt-2">
          <select
            className="w-full rounded-2xl border border-line bg-white px-3.5 py-3"
            value={picked}
            onChange={(e) => setPicked(e.target.value)}
          >
            {catalog.map((x) => (
              <option key={x.id} value={x.id}>
                {t.exercises[x.id]}
              </option>
            ))}
            <option value={CUSTOM}>{t.custom}</option>
          </select>
          {picked === CUSTOM ? (
            <input className="w-full rounded-2xl border border-line bg-white px-3.5 py-3 mt-2" value={custom} onChange={(e) => setCustom(e.target.value)} />
          ) : null}
          <label className="mt-2 block text-sm">
            <span className="text-muted">{t.sets}</span>
            <input
              className="mt-1 w-full rounded-2xl border border-line bg-white px-3.5 py-3"
              inputMode="numeric"
              value={sets}
              onChange={(e) => setSets(e.target.value)}
            />
          </label>
          <label className="mt-2 block text-sm">
            <span className="text-muted">{t.reps}</span>
            <input
              className="mt-1 w-full rounded-2xl border border-line bg-white px-3.5 py-3"
              inputMode="numeric"
              value={reps}
              onChange={(e) => setReps(e.target.value)}
            />
          </label>
          <PrimaryButton className="mt-2" onClick={addEx}>
            {t.saveExercise}
          </PrimaryButton>
        </div>
      ) : null}
      {error ? <p className="mt-2 text-sm text-warn">{error}</p> : null}
    </article>
  );
}

function WeightSizes({
  client,
  lang,
  onSave,
}: {
  client: Client;
  lang: Lang;
  onSave: (date: string, kg: number, sizes: Sizes) => void;
}) {
  const t = copy(lang);
  const today = toIso(new Date());
  const [form, setForm] = useState<VisitForm>(() => visitForm(client, today));
  const [error, setError] = useState<VisitError | "photoBad" | "photoFail" | null>(null);

  // Фото тіла: файл, обраний у формі, і вже збережені фото (дата → адреса картинки).
  const photoInput = useRef<HTMLInputElement>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoUrls, setPhotoUrls] = useState<Map<string, string>>(() => new Map());
  const [photoVersion, setPhotoVersion] = useState(0);
  const urlsRef = useRef<Map<string, string>>(new Map());

  useEffect(() => {
    let live = true;
    bodyPhotos(client.num)
      .then((map) => {
        if (!live) return;
        const next = new Map([...map].map(([date, blob]) => [date, URL.createObjectURL(blob)]));
        urlsRef.current.forEach((url) => URL.revokeObjectURL(url));
        urlsRef.current = next;
        setPhotoUrls(next);
      })
      .catch(() => {
        /* немає сховища фото — показуємо записи без фото */
      });
    return () => {
      live = false;
    };
  }, [client.num, photoVersion]);

  useEffect(() => () => urlsRef.current.forEach((url) => URL.revokeObjectURL(url)), []);
  const [saved, setSaved] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);
  const rows = visitRows(client);

  const weightRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [fromPick, setFromPick] = useState<string | null>(null);
  const [toPick, setToPick] = useState<string | null>(null);
  const weightBad = error === "needWeight" || error === "needWeightSizes";

  function pickDate(date: string) {
    setError(null);
    setSaved(false);
    // Нова дата без запису не стирає вписані числа.
    setForm(date ? changeVisitDate(client, form, date) : { ...form, date });
  }

  async function save() {
    const check = parseVisit(form, today);
    setSaved(false);
    if (!check.ok) {
      // Дата, вага чи розмір не пройшли — не зберігаємо ні запис, ні фото.
      setError(check.error);
      if (check.error === "needWeight" || check.error === "needWeightSizes") weightRef.current?.focus();
      return;
    }
    let blob: Blob | null = null;
    if (photoFile) {
      try {
        blob = await shrinkPhoto(photoFile);
      } catch {
        setError("photoBad");
        return;
      }
    }
    setError(null);
    onSave(check.date, check.kg, check.sizes);
    if (blob) {
      try {
        await putBodyPhoto(client.num, check.date, blob);
        setPhotoVersion((v) => v + 1);
      } catch {
        setError("photoFail");
      }
    }
    setPhotoFile(null);
    if (photoInput.current) photoInput.current.value = "";
    setSaved(true);
  }

  const fieldBase = "mt-1 w-full rounded-2xl border bg-white px-3.5 py-3";
  const field = `${fieldBase} border-line`;

  // Результат: дві збережені дати. Поки тренер не обрав — від найстаршої до найновішої.
  const dates = rows.map((r) => r.date);
  const fromDate = fromPick && dates.includes(fromPick) ? fromPick : (dates.at(-1) ?? "");
  const toDate = toPick && dates.includes(toPick) ? toPick : (dates[0] ?? "");
  const [early, late] = fromDate <= toDate ? [fromDate, toDate] : [toDate, fromDate];
  const earlyRow = rows.find((r) => r.date === early);
  const lateRow = rows.find((r) => r.date === late);

  return (
    <section className="mt-4 rounded-2xl border border-line bg-white p-4">
      {/* Одна кнопка з датою. Поки вона закрита, полів, графіка і записів на картці немає. */}
      <h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="weight-sizes-panel"
          className="flex w-full items-center justify-between gap-3 text-left"
          onClick={() => setOpen((v) => !v)}
        >
          <span>
            <span className="block text-xl font-bold">{t.sizesTitle}</span>
            <span className="block text-sm font-normal text-muted">
              {form.date ? formatDay(form.date, lang) : "—"}
            </span>
          </span>
          <span
            aria-hidden
            className={`shrink-0 text-xl text-muted transition-transform ${open ? "rotate-180" : ""}`}
          >
            ▾
          </span>
        </button>
      </h2>

      {open ? (
        <div id="weight-sizes-panel">
          <div ref={formRef} className="mt-3 grid gap-2">
            <label className="block text-sm">
              <span className="text-muted">{t.dateLabel}</span>
              <input type="date" className={field} max={today} value={form.date} onChange={(e) => pickDate(e.target.value)} />
            </label>
            <label className="block text-sm">
              <span className="text-muted">
                {t.weight}, {t.kg}
              </span>
              <input
                ref={weightRef}
                className={
                  weightBad ? `${fieldBase} border-warn ring-1 ring-warn focus:outline-none focus:ring-2` : field
                }
                aria-invalid={weightBad}
                inputMode="decimal"
                value={form.kg}
                onChange={(e) => setForm({ ...form, kg: e.target.value })}
              />
            </label>
            {MEASURES.map((key: MeasureKey) => (
              <label key={key} className="block text-sm">
                <span className="text-muted">
                  {t.measures[key]}, {t.cm}
                </span>
                <input
                  className={field}
                  inputMode="decimal"
                  value={form.sizes[key]}
                  onChange={(e) => setForm({ ...form, sizes: { ...form.sizes, [key]: e.target.value } })}
                />
              </label>
            ))}
            <label className="block cursor-pointer rounded-2xl text-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand">
              <span className="text-muted">{t.bodyPhoto}</span>
              {/* Свій напис замість «Choose File» браузера — текст тренера українською. */}
              <span className="mt-1 flex items-center gap-3">
                <span className="shrink-0 rounded-2xl border border-line bg-white px-4 py-2.5 font-semibold">
                  {t.choosePhoto}
                </span>
                <span className="min-w-0 truncate text-muted">{photoFile ? photoFile.name : t.noPhoto}</span>
              </span>
              <input
                ref={photoInput}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  setPhotoFile(e.target.files?.[0] ?? null);
                  setSaved(false);
                }}
              />
            </label>
            {photoUrls.has(form.date) ? <p className="text-sm text-muted">{t.photoReplace}</p> : null}
            <PrimaryButton className="mt-1" onClick={save}>
              {t.save}
            </PrimaryButton>
            {error ? (
              <p role="alert" className="text-sm text-warn">
                {t[error]}
              </p>
            ) : null}
            {saved ? (
              <p role="status" className="text-sm text-brand">
                {t.visitSaved}
              </p>
            ) : null}
          </div>

          <WeightChart client={client} lang={lang} />

          {rows.length ? (
            <section aria-label={t.resultTitle} className="mt-5 rounded-xl bg-paper p-3">
              <h3 className="font-semibold">{t.resultTitle}</h3>
              {rows.length === 1 ? (
                <p className="mt-1 text-sm">{t.startNote}</p>
              ) : (
                <>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <label className="block text-sm">
                      <span className="text-muted">{t.fromDate}</span>
                      <select className={field} value={fromDate} onChange={(e) => setFromPick(e.target.value)}>
                        {rows.map((r) => (
                          <option key={r.date} value={r.date}>
                            {shortDay(r.date)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block text-sm">
                      <span className="text-muted">{t.toDate}</span>
                      <select className={field} value={toDate} onChange={(e) => setToPick(e.target.value)}>
                        {rows.map((r) => (
                          <option key={r.date} value={r.date}>
                            {shortDay(r.date)}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  {early === late || !earlyRow || !lateRow ? (
                    <p className="mt-2 text-sm text-muted">{t.sameDates}</p>
                  ) : (
                    <ResultLines t={t} from={earlyRow} to={lateRow} />
                  )}
                </>
              )}
            </section>
          ) : null}

          <h3 className="mt-5 font-semibold">
            {t.history}
            {rows.length ? <span className="font-normal text-muted"> · {rows.length}</span> : null}
          </h3>
          {rows.length ? (
            <ul
              aria-label={t.history}
              className="mt-2 max-h-56 divide-y divide-line overflow-y-auto rounded-xl border border-line px-3"
            >
              {rows.map((row, i) => (
                <li key={row.date} className="flex items-center justify-between gap-3 py-2.5">
                  {photoUrls.get(row.date) ? (
                    <a href={photoUrls.get(row.date)} target="_blank" rel="noreferrer" className="shrink-0">
                      <Image
                        src={photoUrls.get(row.date)!}
                        alt={`${t.photoAlt}: ${formatDay(row.date, lang)}`}
                        width={48}
                        height={48}
                        unoptimized
                        className="h-12 w-12 rounded-lg object-cover"
                      />
                    </a>
                  ) : null}
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="font-semibold">{formatDay(row.date, lang)}</p>
                    <p>
                      {[
                        row.kg != null ? `${row.kg} ${t.kg}` : `— ${t.kg}`,
                        ...MEASURES.filter((key) => row.sizes[key] != null).map(
                          (key) => `${t.measures[key]} ${row.sizes[key]} ${t.cm}`,
                        ),
                      ].join(" · ")}
                    </p>
                    <p className="text-muted">
                      {rows[i + 1] ? diffText(t, visitDiff(rows[i + 1], row)) : t.startShort}
                    </p>
                  </div>
                  <button
                    className="shrink-0 rounded-2xl border border-line bg-white px-3 py-2 text-sm font-semibold"
                    onClick={() => {
                      pickDate(row.date);
                      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                  >
                    {t.editVisit}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-muted">{t.noVisits}</p>
          )}
        </div>
      ) : null}
    </section>
  );
}

type T = ReturnType<typeof copy>;

/** Графік ваги всередині розділу «Вага і розміри». Від двох записів. */
function WeightChart({ client, lang }: { client: Client; lang: Lang }) {
  const t = copy(lang);
  const wSorted = [...(client.weights ?? [])].sort((a, b) => a.date.localeCompare(b.date));
  const wDeltaPrev = wSorted.length >= 2 ? round1(wSorted.at(-1)!.kg - wSorted.at(-2)!.kg) : null;
  const wDeltaStart = wSorted.length >= 2 ? round1(wSorted.at(-1)!.kg - wSorted[0].kg) : null;
  const say = (d: number, vs: string) =>
    d < 0
      ? `${t.weightDown} ${Math.abs(d)} ${t.kg} (${vs})`
      : d > 0
        ? `${t.weightUp} ${d} ${t.kg} (${vs})`
        : t.weightSame;

  return (
    <section aria-label={t.chartWeight} className="mt-5">
      <h3 className="font-semibold">{t.chartWeight}</h3>
      {wSorted.length < 2 ? (
        <p className="mt-1 text-sm text-muted">{t.fewWeight}</p>
      ) : (
        <>
          <LineChart
            values={wSorted.map((w) => w.kg)}
            labels={wSorted.map((w) => `${formatDay(w.date, lang)}: ${w.kg} ${t.kg}`)}
          />
          <p className="mt-2 text-sm">{say(wDeltaPrev!, t.vsPrev)}</p>
          {wDeltaStart != null && wDeltaStart !== wDeltaPrev ? (
            <p className="text-sm text-muted">{say(wDeltaStart, t.vsStart)}</p>
          ) : null}
        </>
      )}
    </section>
  );
}

/** «10.11.2026» — коротко, щоб дата влазила в поле на телефоні. */
function shortDay(iso: string) {
  return `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;
}

function signed(n: number) {
  return n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : "0";
}

/** «−0.6 кг · Талія −1 см» або «без змін». */
function diffText(t: T, d: VisitDiff) {
  const parts = [
    d.kg != null && d.kg !== 0 ? `${signed(d.kg)} ${t.kg}` : null,
    ...MEASURES.filter((key) => d.sizes[key] != null && d.sizes[key] !== 0).map(
      (key) => `${t.measures[key]} ${signed(d.sizes[key]!)} ${t.cm}`,
    ),
  ].filter(Boolean);
  return parts.length ? parts.join(" · ") : t.noChange;
}

/** Результат між двома датами: було → стало і різниця. */
function ResultLines({ t, from, to }: { t: T; from: VisitRow; to: VisitRow }) {
  const d = visitDiff(from, to);
  const line = (label: string, a: number, b: number, delta: number, unit: string) => (
    <li key={label} className="flex justify-between gap-2">
      <span>{label}</span>
      <span>
        {a} → {b} {unit}{" "}
        <span className="font-semibold">({delta === 0 ? t.noChange : `${signed(delta)} ${unit}`})</span>
      </span>
    </li>
  );
  return (
    <ul aria-label={t.resultTitle} className="mt-2 space-y-1 text-sm">
      {d.kg != null ? line(t.weight, from.kg!, to.kg!, d.kg, t.kg) : null}
      {MEASURES.filter((key) => d.sizes[key] != null).map((key) =>
        line(t.measures[key], from.sizes[key]!, to.sizes[key]!, d.sizes[key]!, t.cm),
      )}
    </ul>
  );
}

/** Невеликий графік: одна точка на кожну збережену вагу. */
function LineChart({ values, labels }: { values: number[]; labels: string[] }) {
  const w = 300;
  const h = 90;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const r = values.length > 60 ? 1.5 : values.length > 20 ? 2.5 : 4;
  const xy = values.map((v, i) => [
    10 + (i * (w - 20)) / Math.max(values.length - 1, 1),
    h - 10 - ((v - min) / span) * (h - 20),
  ]);
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      className="mt-2 h-24 w-full"
      role="img"
      aria-label={labels.join("; ")}
    >
      <polyline
        fill="none"
        stroke="#0f766e"
        strokeWidth="2.5"
        vectorEffect="non-scaling-stroke"
        points={xy.map((p) => p.join(",")).join(" ")}
      />
      {xy.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#115e59">
          <title>{labels[i]}</title>
        </circle>
      ))}
    </svg>
  );
}

function LangBar({ lang, onLang }: { lang: Lang; onLang: (l: Lang) => void }) {
  return (
    <select
      className="w-full rounded-2xl border border-line bg-white px-3 py-2 font-semibold"
      value={lang}
      onChange={(e) => onLang(e.target.value as Lang)}
    >
      {LANGS.map((l) => (
        <option key={l} value={l}>
          {LANG_LABEL[l]}
        </option>
      ))}
    </select>
  );
}

function Icon({
  children,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      className="h-9 w-9 rounded-xl border border-line bg-white text-lg leading-none disabled:opacity-30"
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

/** Двері клієнта: велика кнопка, що відкриває свій розділ. */
function DoorButton({
  open,
  controls,
  onClick,
  children,
}: {
  open: boolean;
  controls: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={controls}
      className={
        open
          ? "rounded-2xl bg-brand px-3 py-3.5 font-semibold text-white"
          : "rounded-2xl border border-line bg-white px-3 py-3.5 font-semibold"
      }
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function SmallIcon({
  label,
  onClick,
  disabled,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      className="h-6 w-7 rounded-lg border border-line bg-white text-sm leading-none disabled:opacity-30"
      disabled={disabled}
      onClick={onClick}
    >
      {label}
    </button>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto min-h-full max-w-md px-4 py-6 pb-20">{children}</main>;
}

function Banner({ children }: { children: React.ReactNode }) {
  return <p className="mt-3 rounded-2xl bg-soft px-4 py-3 text-sm font-medium text-brand-2">{children}</p>;
}

function round1(n: number) {
  return Math.round(n * 10) / 10;
}

function shiftWeek(
  days: number,
  monday: string,
  trainDate: string,
  setTrainDate: (iso: string) => void,
) {
  const start = parseIso(monday);
  start.setDate(start.getDate() + days);
  const idx = weekdayIndex(trainDate);
  setTrainDate(weekDates(toIso(start))[idx]);
}

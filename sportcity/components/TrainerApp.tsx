"use client";

import { useEffect, useMemo, useState } from "react";
import MusclePic from "@/components/MusclePic";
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
  latestMeasure,
  latestSessionDate,
  latestWeight,
  normalizeClient,
  mondayOf,
  nextClientNum,
  parseIso,
  seedClients,
  sessionOf,
  toIso,
  uid,
  weekDates,
  weekdayIndex,
} from "@/lib/trainer";

type Screen = "login" | "home" | "list" | "card";
type Popup = { kind: "weight" } | { kind: "measure"; key: MeasureKey };

const MAX = 10;
const CUSTOM = "__custom";

export default function TrainerApp() {
  const [ready, setReady] = useState(false);
  const [lang, setLang] = useState<Lang>("uk");
  const [screen, setScreen] = useState<Screen>("login");
  const [clients, setClients] = useState<Client[]>(seedClients);
  const [openNum, setOpenNum] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newGoal, setNewGoal] = useState<GoalId>("keep");
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [trainDate, setTrainDate] = useState(toIso(new Date()));
  const [popup, setPopup] = useState<Popup | null>(null);
  const [popDate, setPopDate] = useState(toIso(new Date()));
  const [popVal, setPopVal] = useState("");
  const [cal, setCal] = useState(() => {
    const n = new Date();
    return { y: n.getFullYear(), m: n.getMonth() };
  });

  const t = copy(lang);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem(LANG_KEY) as Lang | null;
      if (savedLang && LANGS.includes(savedLang)) setLang(savedLang);
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Client[];
        if (Array.isArray(parsed) && parsed.length) setClients(parsed.map(normalizeClient));
      }
    } catch {
      /* демо */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(clients));
    localStorage.setItem(LANG_KEY, lang);
  }, [clients, lang, ready]);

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
        <button
          className="mt-8 w-full rounded-2xl bg-brand py-3.5 font-semibold text-white"
          onClick={() => setScreen("home")}
        >
          {t.login}
        </button>
        <p className="mt-3 text-center text-sm text-muted">{t.demo}</p>
      </Shell>
    );
  }

  if (!ready) {
    return (
      <Shell>
        <LangBar lang={lang} onLang={setLang} />
        <p className="text-muted">{t.loading}</p>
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
          onClick={() => {
            setAdding(false);
            setScreen("list");
          }}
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
        <button
          className="mt-4 w-full rounded-2xl bg-brand py-3.5 font-semibold text-white"
          onClick={() => {
            setAdding(true);
            setFormError("");
            setNewName("");
            setNewGoal("keep");
          }}
        >
          {t.addClient}
        </button>
        {adding ? (
          <form
            className="mt-4 rounded-2xl border border-line bg-white p-4"
            onSubmit={(event) => {
              event.preventDefault();
              const name = newName.trim();
              if (!name) {
                setFormError(t.needName);
                return;
              }
              setClients((prev) => [
                {
                  num: nextClientNum(prev),
                  name,
                  goal: newGoal,
                  weights: [],
                  measures: [],
                  sessions: [],
                },
                ...prev,
              ]);
              setAdding(false);
              flash(t.added);
            }}
          >
            <p className="text-sm text-muted">{t.anketaHint}</p>
            <label className="mt-3 block text-sm font-medium">{t.name}</label>
            <input
              className="w-full rounded-2xl border border-line bg-white px-3.5 py-3"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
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
            {formError ? <p className="mt-3 text-sm text-warn">{formError}</p> : null}
            <div className="mt-4 flex gap-2">
              <button className="rounded-2xl bg-brand py-3.5 font-semibold text-white flex-1" type="submit">
                {t.save}
              </button>
              <button className="rounded-2xl border border-line bg-white px-4 py-3 font-semibold flex-1" type="button" onClick={() => setAdding(false)}>
                {t.cancel}
              </button>
            </div>
          </form>
        ) : null}
        <ul className="mt-5 space-y-3">
          {clients.map((item) => (
            <li key={item.num} className="rounded-2xl border border-line bg-white p-4">
              <p className="text-lg font-semibold">{item.name}</p>
              <p className="text-sm text-muted">{t.goals[item.goal]}</p>
              <button
                className="rounded-2xl bg-brand py-3.5 font-semibold text-white mt-3 w-full"
                onClick={() => {
                  setOpenNum(item.num);
                  setTrainDate(latestSessionDate(item) ?? toIso(new Date()));
                  setPopup(null);
                  setScreen("card");
                }}
              >
                {t.openCard}
              </button>
              <button
                className="rounded-2xl border border-line bg-white px-4 py-3 font-semibold mt-2 w-full text-warn"
                onClick={() => {
                  if (!window.confirm(t.confirmDelete)) return;
                  setClients((prev) => prev.filter((row) => row.num !== item.num));
                  flash(t.deleted);
                }}
              >
                {t.deleteClient}
              </button>
            </li>
          ))}
        </ul>
      </Shell>
    );
  }

  if (!client) {
    return (
      <Shell>
        <button className="rounded-2xl bg-brand py-3.5 font-semibold text-white w-full" onClick={() => setScreen("list")}>
          {t.clients}
        </button>
      </Shell>
    );
  }

  // Тут клієнт точно є: копія потрібна, щоб функції нижче теж це знали.
  const openClient: Client = client;
  const lastW = latestWeight(client);
  const monday = mondayOf(trainDate);
  const week = weekDates(monday);
  const groups = sessionOf(client, trainDate).groups;
  const wSorted = [...(client.weights ?? [])].sort((a, b) => a.date.localeCompare(b.date));

  function saveSession(next: GroupPlan[]) {
    patch(openClient.num, (c) => {
      const rest = c.sessions.filter((s) => s.date !== trainDate);
      return {
        ...c,
        sessions: next.length ? [...rest, { date: trainDate, groups: next }] : rest,
      };
    });
  }

  function openWeight() {
    setPopup({ kind: "weight" });
    setPopDate(toIso(new Date()));
    setPopVal(lastW ? String(lastW.kg) : "");
  }

  function openMeasure(key: MeasureKey) {
    const last = latestMeasure(openClient, key);
    setPopup({ kind: "measure", key });
    setPopDate(toIso(new Date()));
    setPopVal(last?.[key] != null ? String(last[key]) : "");
  }

  function savePopup() {
    const n = Number(popVal.replace(",", "."));
    if (!Number.isFinite(n) || n <= 0) {
      flash(popup?.kind === "weight" ? t.needReps : t.needReps);
      return;
    }
    if (popup?.kind === "weight") {
      patch(openClient.num, (c) => ({
        ...c,
        weights: [...c.weights.filter((w) => w.date !== popDate), { date: popDate, kg: n }],
      }));
    } else if (popup?.kind === "measure") {
      patch(openClient.num, (c) => {
        const rest = c.measures.filter((row) => row.date !== popDate);
        const same = c.measures.find((row) => row.date === popDate) ?? { date: popDate };
        return { ...c, measures: [...rest, { ...same, [popup.key]: n }] };
      });
    }
    setPopup(null);
    flash(t.save);
  }

  const wDeltaPrev =
    wSorted.length >= 2 ? round1(wSorted.at(-1)!.kg - wSorted.at(-2)!.kg) : null;
  const wDeltaStart =
    wSorted.length >= 2 ? round1(wSorted.at(-1)!.kg - wSorted[0].kg) : null;

  return (
    <Shell>
      <LangBar lang={lang} onLang={setLang} />
      {notice ? <Banner>{notice}</Banner> : null}
      <button
        className="rounded-2xl border border-line bg-white px-4 py-3 font-semibold mt-3"
        onClick={() => {
          setScreen("list");
          setOpenNum(null);
        }}
      >
        ← {t.clients}
      </button>
      <p className="mt-4 text-sm text-muted">{t.card}</p>
      <h1 className="text-2xl font-bold">{client.name}</h1>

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

      <div className="mt-4 grid gap-2">
        <button className="rounded-2xl bg-brand py-3.5 font-semibold text-white w-full text-left" onClick={openWeight}>
          {t.weight}
          {lastW ? ` · ${lastW.kg} ${t.kg}` : ""}
        </button>
        {MEASURES.map((key) => {
          const last = latestMeasure(client, key);
          const val = last?.[key];
          return (
            <button key={key} className="rounded-2xl border border-line bg-white px-4 py-3 font-semibold w-full text-left" onClick={() => openMeasure(key)}>
              {t.measures[key]}
              {val != null ? ` · ${val} ${t.cm}` : ""}
            </button>
          );
        })}
      </div>

      {popup ? (
        <div className="mt-3 rounded-2xl border border-line bg-white p-4">
          <p className="font-semibold">
            {popup.kind === "weight" ? t.weight : t.measures[popup.key]}
          </p>
          <Calendar
            year={cal.y}
            month={cal.m}
            selected={popDate}
            marks={
              popup.kind === "weight"
                ? (client.weights ?? []).map((w) => w.date)
                : (client.measures ?? []).filter((m) => m[popup.key] != null).map((m) => m.date)
            }
            onMonth={(y, m) => setCal({ y, m })}
            onPick={(iso) => {
              setPopDate(iso);
              if (popup.kind === "weight") {
                const found = (client.weights ?? []).find((w) => w.date === iso);
                setPopVal(found ? String(found.kg) : "");
              } else {
                const found = (client.measures ?? []).find((m) => m.date === iso);
                setPopVal(found?.[popup.key] != null ? String(found[popup.key]) : "");
              }
            }}
          />
          <p className="mt-2 text-sm text-muted">
            {popDate} · {t.days[weekdayIndex(popDate)]}
          </p>
          <input
            className="w-full rounded-2xl border border-line bg-white px-3.5 py-3 mt-2"
            inputMode="decimal"
            value={popVal}
            onChange={(e) => setPopVal(e.target.value)}
            placeholder={popup.kind === "weight" ? "63.6" : "72"}
          />
          <div className="mt-3 flex gap-2">
            <button className="rounded-2xl bg-brand py-3.5 font-semibold text-white flex-1" onClick={savePopup}>
              {t.save}
            </button>
            <button className="rounded-2xl border border-line bg-white px-4 py-3 font-semibold flex-1" onClick={() => setPopup(null)}>
              {t.close}
            </button>
          </div>
        </div>
      ) : null}

      <section className="mt-6 space-y-4">
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="font-semibold">{t.chartWeight}</p>
          {wSorted.length < 2 ? (
            <p className="mt-2 text-sm text-muted">{t.fewWeight}</p>
          ) : (
            <>
              <LineChart values={wSorted.map((w) => w.kg)} />
              <p className="mt-2 text-sm">
                {wDeltaPrev == null
                  ? t.weightSame
                  : wDeltaPrev < 0
                    ? `${t.weightDown} ${Math.abs(wDeltaPrev)} ${t.kg} (${t.vsPrev})`
                    : wDeltaPrev > 0
                      ? `${t.weightUp} ${wDeltaPrev} ${t.kg} (${t.vsPrev})`
                      : t.weightSame}
              </p>
              {wDeltaStart != null && wDeltaStart !== wDeltaPrev ? (
                <p className="text-sm text-muted">
                  {wDeltaStart < 0
                    ? `${t.weightDown} ${Math.abs(wDeltaStart)} ${t.kg} (${t.vsStart})`
                    : wDeltaStart > 0
                      ? `${t.weightUp} ${wDeltaStart} ${t.kg} (${t.vsStart})`
                      : t.weightSame}
                </p>
              ) : null}
            </>
          )}
        </div>
      </section>

      <section className="mt-6">
        <h2 className="text-xl font-bold">{t.training}</h2>
        <p className="text-sm text-muted">{t.planHint}</p>
        <div className="mt-3 flex gap-2">
          <button
            className="rounded-2xl border border-line bg-white px-4 py-3 font-semibold flex-1"
            onClick={() => shiftWeek(-7, monday, trainDate, setTrainDate)}
          >
            ←
          </button>
          <button
            className="rounded-2xl border border-line bg-white px-4 py-3 font-semibold flex-1"
            onClick={() => shiftWeek(7, monday, trainDate, setTrainDate)}
          >
            →
          </button>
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
      <button className="rounded-2xl bg-brand py-3.5 font-semibold text-white w-full" onClick={() => setPickG((v) => !v)}>
        {t.addGroup}
      </button>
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
          <button className="rounded-2xl bg-brand py-3.5 font-semibold text-white mt-4 w-full" onClick={() => setPickG(true)}>
            {t.addGroup}
          </button>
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
      <button className="rounded-2xl border border-line bg-white px-4 py-3 font-semibold w-full" onClick={() => setOpen((v) => !v)}>
        {t.addMuscle}
      </button>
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
            <li key={ex.id} className="rounded-xl bg-white px-3 py-2">
              <div className="flex items-center gap-2">
                <span className="w-5 text-sm text-muted">{i + 1}.</span>
                <span className="flex-1 font-medium">
                  {ex.name ?? t.exercises[ex.catalogId] ?? t.nameLabel}
                </span>
                <Icon disabled={i === 0} onClick={() => move(i, -1)}>
                  ↑
                </Icon>
                <Icon disabled={i === block.exercises.length - 1} onClick={() => move(i, 1)}>
                  ↓
                </Icon>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 pl-5">
                <label className="text-sm">
                  <span className="text-muted">{t.sets}</span>
                  <input
                    className="mt-1 w-full rounded-xl border border-line py-1 text-center"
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
                </label>
                <label className="text-sm">
                  <span className="text-muted">{t.reps}</span>
                  <input
                    className="mt-1 w-full rounded-xl border border-line py-1 text-center"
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
                </label>
              </div>
              <label className="mt-2 flex items-center gap-2 pl-5 text-sm">
                <input
                  type="checkbox"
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
                {t.doneLabel}
              </label>
              <div className="mt-1 flex justify-end pl-5">
                <Icon
                  onClick={() =>
                    onUpdate({
                      ...block,
                      exercises: block.exercises.filter((x) => x.id !== ex.id),
                    })
                  }
                >
                  ×
                </Icon>
              </div>
            </li>
          ))}
        </ol>
      )}
      <button
        className="rounded-2xl border border-line bg-white px-4 py-3 font-semibold mt-3 w-full"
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
      </button>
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
          <button className="rounded-2xl bg-brand py-3.5 font-semibold text-white mt-2 w-full" onClick={addEx}>
            {t.saveExercise}
          </button>
        </div>
      ) : null}
      {error ? <p className="mt-2 text-sm text-warn">{error}</p> : null}
    </article>
  );
}

function Calendar({
  year,
  month,
  selected,
  marks,
  onMonth,
  onPick,
}: {
  year: number;
  month: number;
  selected: string;
  marks: string[];
  onMonth: (y: number, m: number) => void;
  onPick: (iso: string) => void;
}) {
  const first = new Date(year, month, 1);
  const pad = (first.getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  const cells = [...Array.from({ length: pad }, () => null), ...Array.from({ length: count }, (_, i) => i + 1)];
  return (
    <div className="mt-3 rounded-2xl border border-line p-3">
      <div className="mb-2 flex items-center justify-between">
        <button
          className="rounded-xl border border-line px-3 py-1"
          onClick={() => {
            const d = new Date(year, month - 1, 1);
            onMonth(d.getFullYear(), d.getMonth());
          }}
        >
          ←
        </button>
        <span className="font-semibold">
          {month + 1}.{year}
        </span>
        <button
          className="rounded-xl border border-line px-3 py-1"
          onClick={() => {
            const d = new Date(year, month + 1, 1);
            onMonth(d.getFullYear(), d.getMonth());
          }}
        >
          →
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {cells.map((day, i) => {
          if (!day) return <span key={`e${i}`} />;
          const iso = toIso(new Date(year, month, day));
          const on = iso === selected;
          const marked = marks.includes(iso);
          return (
            <button
              key={iso}
              className={`rounded-lg py-2 ${on ? "bg-brand font-semibold text-white" : marked ? "bg-soft font-semibold" : ""}`}
              onClick={() => onPick(iso)}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function LineChart({ values }: { values: number[] }) {
  const w = 280;
  const h = 110;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => {
    const x = 10 + (i * (w - 20)) / Math.max(values.length - 1, 1);
    const y = h - 12 - ((v - min) / span) * (h - 24);
    return `${x},${y}`;
  });
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mt-2 w-full">
      <polyline fill="none" stroke="#0f766e" strokeWidth="3" points={pts.join(" ")} />
      {values.map((v, i) => {
        const x = 10 + (i * (w - 20)) / Math.max(values.length - 1, 1);
        const y = h - 12 - ((v - min) / span) * (h - 24);
        return <circle key={i} cx={x} cy={y} r="4" fill="#115e59" />;
      })}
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

"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import ClientCard from "@/components/cabinet/ClientCard";
import ClientDataDoor from "@/components/cabinet/ClientDataDoor";
import ClientDoors, { type Door } from "@/components/cabinet/ClientDoors";
import ClientList from "@/components/cabinet/ClientList";
import HomeMenu from "@/components/cabinet/HomeMenu";
import LoginScreen from "@/components/cabinet/LoginScreen";
import NewClientForm from "@/components/cabinet/NewClientForm";
import TrainingDoor from "@/components/cabinet/TrainingDoor";
import Banner from "@/components/ui/Banner";
import { PrimaryButton } from "@/components/ui/Buttons";
import LangBar from "@/components/ui/LangBar";
import Shell from "@/components/ui/Shell";
import { addNewClient, shiftedDay, withSession } from "@/lib/cabinet";
import { SERVER_CLIENTS, listenBrowser, readClients, readLang, writeCabinet } from "@/lib/cabinet-store";
import { deleteBodyPhotos } from "@/lib/photos";
import { copy } from "@/lib/i18n";
import { mondayOf, toIso, weekDates } from "@/lib/dates";
import { latestSessionDate, sessionOf } from "@/lib/sessions";
import type { Client, GoalId, GroupPlan, Lang } from "@/lib/types";
import { checkNewClient, emptyVisitForm, saveVisit, type VisitForm } from "@/lib/visits";

type Screen = "login" | "home" | "list" | "card";

export default function TrainerApp() {
  /* ---------- Дані ---------- */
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
  const [door, setDoor] = useState<Door | null>(null);
  const [notice, setNotice] = useState("");
  const [trainDate, setTrainDate] = useState(toIso(new Date()));

  const t = copy(lang);

  useEffect(() => {
    if (chosenLang === null && chosenClients === null) return;
    writeCabinet(chosenLang ?? readLang(), chosenClients ?? readClients());
  }, [chosenLang, chosenClients]);

  const client = clients.find((item) => item.num === openNum) ?? null;

  /* ---------- Обробники дій ---------- */
  function setLang(next: Lang) {
    setChosenLang(next);
  }

  function setClients(action: Client[] | ((prev: Client[]) => Client[])) {
    setChosenClients((prev) => {
      const base = prev ?? readClients();
      return typeof action === "function" ? action(base) : action;
    });
  }

  function patch(num: number, fn: (c: Client) => Client) {
    setClients((prev) => prev.map((c) => (c.num === num ? fn(c) : c)));
  }

  function flash(text: string) {
    setNotice(text);
    window.setTimeout(() => setNotice(""), 2000);
  }

  function openClient(item: Client) {
    setOpenNum(item.num);
    setDoor(null);
    setTrainDate(latestSessionDate(item) ?? toIso(new Date()));
    setScreen("card");
  }

  function deleteClient(item: Client) {
    if (!window.confirm(t.confirmDelete)) return;
    setClients((prev) => prev.filter((row) => row.num !== item.num));
    // Номер може дістатись новому клієнту — чужі фото йому не потрібні.
    deleteBodyPhotos(item.num).catch(() => {});
    flash(t.deleted);
  }

  function addClient() {
    const today = toIso(new Date());
    const check = checkNewClient(newName, newVisit, today);
    if (!check.ok) {
      setFormError(t[check.error]);
      return;
    }
    setClients((prev) => addNewClient(prev, check, newGoal));
    setFormError("");
    setNewName("");
    setNewGoal("keep");
    setNewVisit(emptyVisitForm(today));
    flash(check.droppedSizes ? t.addedNoVisit : t.added);
  }

  /* ---------- Збирання екрана ---------- */
  if (screen === "login") {
    return (
      <Shell>
        <LangBar lang={lang} onLang={setLang} />
        <LoginScreen t={t} onLogin={() => setScreen("home")} />
      </Shell>
    );
  }

  if (screen === "home") {
    return (
      <Shell>
        <LangBar lang={lang} onLang={setLang} />
        <HomeMenu t={t} onLogout={() => setScreen("login")} onClients={() => setScreen("list")} />
      </Shell>
    );
  }

  if (screen === "list") {
    return (
      <Shell>
        <LangBar lang={lang} onLang={setLang} />
        {notice ? <Banner>{notice}</Banner> : null}
        <ClientList
          t={t}
          clients={clients}
          onBack={() => setScreen("home")}
          onOpen={openClient}
          onDelete={deleteClient}
        />
        <NewClientForm
          t={t}
          name={newName}
          goal={newGoal}
          visit={newVisit}
          error={formError}
          onName={setNewName}
          onGoal={setNewGoal}
          onVisit={setNewVisit}
          onSubmit={addClient}
        />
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
  const current: Client = client;
  const monday = mondayOf(trainDate);
  const week = weekDates(monday);
  const groups = sessionOf(client, trainDate).groups;

  function saveSession(next: GroupPlan[]) {
    patch(current.num, (c) => withSession(c, trainDate, next));
  }

  return (
    <Shell>
      <LangBar lang={lang} onLang={setLang} />
      {notice ? <Banner>{notice}</Banner> : null}
      <ClientCard
        t={t}
        name={client.name}
        onBack={() => {
          setScreen("list");
          setOpenNum(null);
        }}
      />
      <ClientDoors t={t} door={door} onToggle={(d) => setDoor(door === d ? null : d)} />

      {door === "data" ? (
        <ClientDataDoor
          t={t}
          client={client}
          lang={lang}
          onGoal={(goal) => patch(client.num, (c) => ({ ...c, goal }))}
          onSaveVisit={(date, kg, sizes) => patch(current.num, (c) => saveVisit(c, date, kg, sizes))}
        />
      ) : null}

      {door === "training" ? (
        <TrainingDoor
          t={t}
          week={week}
          trainDate={trainDate}
          groups={groups}
          onShiftWeek={(days) => setTrainDate(shiftedDay(days, monday, trainDate))}
          onPickDay={setTrainDate}
          onChangeSession={saveSession}
          onFlash={flash}
        />
      ) : null}
    </Shell>
  );
}

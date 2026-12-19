"use client";

import { useRef, useState } from "react";
import BodyPhotoField from "@/components/cabinet/BodyPhotoField";
import VisitFields from "@/components/cabinet/VisitFields";
import VisitHistory from "@/components/cabinet/VisitHistory";
import VisitResult from "@/components/cabinet/VisitResult";
import WeightChart from "@/components/cabinet/WeightChart";
import { PrimaryButton } from "@/components/ui/Buttons";
import { putBodyPhoto, shrinkPhoto } from "@/lib/photos";
import { useBodyPhotos } from "@/lib/useBodyPhotos";
import { copy } from "@/lib/i18n";
import { formatDay, toIso } from "@/lib/dates";
import type { Client, Lang } from "@/lib/types";
import {
  changeVisitDate,
  parseVisit,
  visitForm,
  visitRows,
  type Sizes,
  type VisitError,
  type VisitForm,
} from "@/lib/visits";

/** Розділ «Вага і розміри»: запис, фото, графік, результат та історія. */
export default function WeightSizes({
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
  const { photoUrls, reload: reloadPhotos } = useBodyPhotos(client.num);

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
        reloadPhotos();
      } catch {
        setError("photoFail");
      }
    }
    setPhotoFile(null);
    if (photoInput.current) photoInput.current.value = "";
    setSaved(true);
  }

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
            <VisitFields
              t={t}
              today={today}
              form={form}
              weightBad={weightBad}
              weightRef={weightRef}
              onDate={pickDate}
              onForm={setForm}
            />
            <BodyPhotoField
              t={t}
              file={photoFile}
              inputRef={photoInput}
              onFile={(file) => {
                setPhotoFile(file);
                setSaved(false);
              }}
            />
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

          <VisitResult
            t={t}
            rows={rows}
            fromPick={fromPick}
            toPick={toPick}
            onFrom={setFromPick}
            onTo={setToPick}
          />

          <VisitHistory
            t={t}
            lang={lang}
            rows={rows}
            photoUrls={photoUrls}
            onEdit={(date) => {
              pickDate(date);
              formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          />
        </div>
      ) : null}
    </section>
  );
}

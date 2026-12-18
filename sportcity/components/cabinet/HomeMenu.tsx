import type { T } from "@/lib/cabinet";

/** Меню тренера: вихід і кнопка «Клієнти». */
export default function HomeMenu({
  t,
  onLogout,
  onClients,
}: {
  t: T;
  onLogout: () => void;
  onClients: () => void;
}) {
  return (
    <>
      <header className="mt-4 flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted">{t.trainer}</p>
          <h1 className="text-2xl font-bold">Олег Бондар</h1>
        </div>
        <button
          className="rounded-2xl border border-line bg-white px-4 py-2.5 font-semibold"
          onClick={onLogout}
        >
          {t.logout}
        </button>
      </header>
      <button
        className="mt-8 w-full rounded-2xl bg-brand py-4 text-lg font-semibold text-white"
        onClick={onClients}
      >
        {t.clients}
      </button>
    </>
  );
}

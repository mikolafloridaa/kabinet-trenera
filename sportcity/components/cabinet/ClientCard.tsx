import { OutlineButton } from "@/components/ui/Buttons";
import type { T } from "@/lib/cabinet";

/** Верх картки клієнта: назад до списку та ім’я. */
export default function ClientCard({ t, name, onBack }: { t: T; name: string; onBack: () => void }) {
  return (
    <>
      <OutlineButton className="mt-3" onClick={onBack}>
        ← {t.clients}
      </OutlineButton>
      <p className="mt-4 text-sm text-muted">{t.card}</p>
      <h1 className="text-2xl font-bold">{name}</h1>
    </>
  );
}

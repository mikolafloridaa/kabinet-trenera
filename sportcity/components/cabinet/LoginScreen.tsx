import { PrimaryButton } from "@/components/ui/Buttons";
import type { T } from "@/lib/cabinet";

/** Вхід: кнопка «Увійти як Олег Бондар» видна одразу. */
export default function LoginScreen({ t, onLogin }: { t: T; onLogin: () => void }) {
  return (
    <>
      <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-brand">{t.brand}</p>
      <h1 className="mt-2 text-3xl font-bold leading-tight">{t.title}</h1>
      <p className="mt-3 text-muted">{t.subtitle}</p>
      <PrimaryButton className="mt-8" onClick={onLogin}>
        {t.login}
      </PrimaryButton>
      <p className="mt-3 text-center text-sm text-muted">{t.demo}</p>
    </>
  );
}

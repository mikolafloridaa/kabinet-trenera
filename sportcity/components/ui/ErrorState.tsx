"use client";

import { usePathname, useRouter } from "next/navigation";
import { OutlineButton } from "@/components/ui/Buttons";

/** Збій: напис і кнопка, яка ще раз відкриває цю саму сторінку. */
export default function ErrorState({ message }: { message: string }) {
  const router = useRouter();
  const pathname = usePathname();

  function retry() {
    router.replace(pathname);
    router.refresh();
  }

  return (
    <div role="alert" className="mt-6 rounded-card border border-line bg-card p-card text-center">
      <p className="text-body text-warn">{message}</p>
      <OutlineButton type="button" onClick={retry} className="mt-gap">
        Спробувати ще раз
      </OutlineButton>
    </div>
  );
}

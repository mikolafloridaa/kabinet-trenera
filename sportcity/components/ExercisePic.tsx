import Image from "next/image";
import { exercisePhoto } from "@/lib/catalog";

// Малюнок руху зліва в рядку вправи. Немає малюнка — немає і рамки.
export default function ExercisePic({ catalogId, alt }: { catalogId: string; alt: string }) {
  const src = exercisePhoto(catalogId);
  if (!src) return null;
  return (
    <Image
      src={src}
      alt={alt}
      width={40}
      height={40}
      // Малюнки крихітні, тож вантажимо одразу, а не коли блок прокрутили на екран.
      loading="eager"
      className="h-10 w-10 shrink-0 rounded-xl bg-soft"
    />
  );
}

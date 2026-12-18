"use client";

import { useEffect, useRef, useState } from "react";
import { bodyPhotos } from "@/lib/photos";

/** Збережені фото тіла клієнта: дата → адреса картинки. reload — перечитати після нового фото. */
export function useBodyPhotos(num: number) {
  const [photoUrls, setPhotoUrls] = useState<Map<string, string>>(() => new Map());
  const [photoVersion, setPhotoVersion] = useState(0);
  const urlsRef = useRef<Map<string, string>>(new Map());

  useEffect(() => {
    let live = true;
    bodyPhotos(num)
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
  }, [num, photoVersion]);

  useEffect(() => () => urlsRef.current.forEach((url) => URL.revokeObjectURL(url)), []);

  return { photoUrls, reload: () => setPhotoVersion((v) => v + 1) };
}

import DoorButton from "@/components/cabinet/DoorButton";
import type { T } from "@/lib/cabinet";

export type Door = "data" | "training";

/** Двоє дверей: відкриті лише одні. */
export default function ClientDoors({
  t,
  door,
  onToggle,
}: {
  t: T;
  door: Door | null;
  onToggle: (door: Door) => void;
}) {
  return (
    <div className="mt-4 grid grid-cols-2 gap-2">
      <DoorButton open={door === "data"} controls="door-data" onClick={() => onToggle("data")}>
        {t.clientData}
      </DoorButton>
      <DoorButton open={door === "training"} controls="door-training" onClick={() => onToggle("training")}>
        {t.training}
      </DoorButton>
    </div>
  );
}

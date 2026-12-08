import type { MuscleGroup } from "@/lib/trainer";

export default function MusclePic({ group }: { group: MuscleGroup }) {
  return (
    <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-soft">
      {group === "руки" ? <Arms /> : null}
      {group === "спина" ? <Back /> : null}
      {group === "груди" ? <Chest /> : null}
      {group === "ноги" ? <Legs /> : null}
      {group === "плечі" ? <Shoulders /> : null}
      {group === "прес" ? <Abs /> : null}
    </span>
  );
}

function Svg({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden>
      {children}
    </svg>
  );
}

function Arms() {
  return (
    <Svg>
      <path
        d="M18 40c-6-8-4-22 6-26 4 8 6 14 4 22-6 2-8 4-10 4zm28 0c6-8 4-22-6-26-4 8-6 14-4 22 6 2 8 4 10 4z"
        fill="#0f766e"
      />
      <circle cx="22" cy="28" r="5" fill="#115e59" />
      <circle cx="42" cy="28" r="5" fill="#115e59" />
      <path d="M26 44h12v8H26z" fill="#0f766e" opacity="0.5" />
    </Svg>
  );
}

function Back() {
  return (
    <Svg>
      <path d="M32 10c8 4 14 14 14 26-6 4-10 8-14 18-4-10-8-14-14-18 0-12 6-22 14-26z" fill="#0f766e" />
      <path d="M32 18v28" stroke="#ccfbf1" strokeWidth="3" />
    </Svg>
  );
}

function Chest() {
  return (
    <Svg>
      <path d="M14 26c8-10 28-10 36 0-2 10-8 16-18 18-10-2-16-8-18-18z" fill="#0f766e" />
      <path d="M20 30c6-4 18-4 24 0" stroke="#ccfbf1" strokeWidth="3" fill="none" />
    </Svg>
  );
}

function Legs() {
  return (
    <Svg>
      <path d="M24 12h16l-2 16 6 24h-8l-4-16-4 16h-8l6-24z" fill="#0f766e" />
      <path d="M28 28h8" stroke="#ccfbf1" strokeWidth="3" />
    </Svg>
  );
}

function Shoulders() {
  return (
    <Svg>
      <path d="M12 28c8-12 32-12 40 0-8 4-12 6-20 6s-12-2-20-6z" fill="#0f766e" />
      <circle cx="16" cy="26" r="6" fill="#115e59" />
      <circle cx="48" cy="26" r="6" fill="#115e59" />
    </Svg>
  );
}

function Abs() {
  return (
    <Svg>
      <rect x="20" y="14" width="24" height="36" rx="6" fill="#0f766e" />
      <path d="M24 24h16M24 32h16M24 40h16M32 18v28" stroke="#ccfbf1" strokeWidth="2.5" />
    </Svg>
  );
}

/** Сіра плашка на місці того, що ще вантажиться. Розмір — через className. */
export default function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-tile bg-line ${className}`.trim()} />;
}

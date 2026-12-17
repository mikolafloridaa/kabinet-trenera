import Skeleton from "@/components/ui/Skeleton";

type Props = {
  /** Розмір кожної смужки по черзі, наприклад "h-6 w-2/3". */
  lines: string[];
  /** Мітка для тестів. */
  testId?: string;
};

/** Кілька сірих смужок одна під одною, поки дані вантажаться. */
export default function SkeletonLines({ lines, testId }: Props) {
  return (
    <div aria-busy="true" className="mt-4 grid gap-3" data-testid={testId}>
      {lines.map((size, i) => (
        <Skeleton key={i} className={size} />
      ))}
    </div>
  );
}

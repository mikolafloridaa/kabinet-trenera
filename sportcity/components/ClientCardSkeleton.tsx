import Skeleton from "@/components/ui/Skeleton";

/** Картка клієнта, поки дані відкриваються: ім’я, ціль і кілька рядків ваги. */
export default function ClientCardSkeleton() {
  return (
    <div aria-busy="true" className="mt-4 grid gap-3" data-testid="client-card-skeleton">
      <Skeleton className="h-7 w-1/2" />
      <Skeleton className="h-5 w-1/3" />
      <Skeleton className="h-5 w-2/5" />
      <Skeleton className="h-5 w-3/5" />
      <Skeleton className="h-5 w-1/2" />
    </div>
  );
}

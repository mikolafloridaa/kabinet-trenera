import Skeleton from "@/components/ui/Skeleton";

/** Список клієнтів, поки він вантажиться: плашка пошуку і кілька рядків імен. */
export default function ClientsSkeleton() {
  return (
    <div aria-busy="true" className="mt-4 grid gap-3" data-testid="clients-skeleton">
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-6 w-2/3" />
      <Skeleton className="h-6 w-1/2" />
      <Skeleton className="h-6 w-3/5" />
      <Skeleton className="h-6 w-2/5" />
    </div>
  );
}

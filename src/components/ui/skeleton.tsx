import { cn } from '@/lib/utils';

export function Skeleton({
  className,
  rounded = 'md',
}: {
  className?: string;
  rounded?: 'sm' | 'md' | 'lg' | 'full';
}) {
  const radius =
    rounded === 'sm' ? 'rounded-[6px]' : rounded === 'full' ? 'rounded-full' : rounded === 'lg' ? 'rounded-[12px]' : 'rounded-[8px]';

  return (
    <div
      className={cn(
        'shimmer',
        radius,
        className
      )}
      aria-hidden="true"
    />
  );
}

export function TripCardSkeleton() {
  return (
    <div className="rounded-[20px] border border-[#EAEFED] bg-white p-5">
      <div className="flex items-start gap-3.5">
        <Skeleton className="h-14 w-14" rounded="lg" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
        <Skeleton className="h-9 w-16" rounded="md" />
      </div>
      <div className="mt-4 flex items-center gap-2.5">
        <div className="flex -space-x-2">
          <Skeleton className="h-7 w-7" rounded="full" />
          <Skeleton className="h-7 w-7" rounded="full" />
          <Skeleton className="h-7 w-7" rounded="full" />
        </div>
        <Skeleton className="h-3 w-20" />
      </div>
      <Skeleton className="mt-3 h-[7px] w-full" rounded="full" />
    </div>
  );
}

export function ExpenseRowSkeleton() {
  return (
    <div className="flex items-center gap-3.5 px-5 py-3.5">
      <Skeleton className="h-11 w-11" rounded="lg" />
      <div className="flex-1 space-y-1.5">
        <Skeleton className="h-4 w-2/5" />
        <Skeleton className="h-3 w-1/4" />
      </div>
      <div className="space-y-1.5 text-right">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-3 w-12" />
      </div>
    </div>
  );
}

export function BalanceRowSkeleton() {
  return (
    <div className="flex items-center gap-3 px-5 py-4">
      <Skeleton className="h-11 w-11" rounded="lg" />
      <div className="flex-1 space-y-1.5">
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-3 w-1/5" />
      </div>
      <Skeleton className="h-9 w-20" rounded="md" />
    </div>
  );
}

export function ActivityItemSkeleton() {
  return (
    <div className="flex items-center gap-3.5 px-5 py-4">
      <Skeleton className="h-[42px] w-[42px]" rounded="full" />
      <div className="flex-1 space-y-1.5">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
      <Skeleton className="h-4 w-16" />
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="rounded-[22px] border border-[#EAEFED] bg-white p-[22px]">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="mt-2 h-9 w-32" />
    </div>
  );
}

export function HeroStatSkeleton() {
  return (
    <div className="relative overflow-hidden rounded-[24px] bg-[var(--primary)]/15 p-6 pt-7">
      <Skeleton className="h-3 w-28" />
      <Skeleton className="mt-2 h-12 w-44" />
      <div className="mt-5 flex gap-2.5">
        <Skeleton className="h-7 w-20" rounded="md" />
        <Skeleton className="h-7 w-24" rounded="md" />
      </div>
    </div>
  );
}

export function DashboardSkeletons() {
  return (
    <div className="space-y-8">
      <div className="flex gap-4 items-stretch">
        <HeroStatSkeleton />
        <div className="flex-1 flex gap-4">
          <StatCardSkeleton />
          <StatCardSkeleton />
        </div>
      </div>
      <div className="space-y-3">
        <Skeleton className="h-5 w-24" />
        <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(320px,1fr))]">
          <TripCardSkeleton />
          <TripCardSkeleton />
          <TripCardSkeleton />
          <TripCardSkeleton />
        </div>
      </div>
    </div>
  );
}

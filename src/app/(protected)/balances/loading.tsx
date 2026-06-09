import { BalanceRowSkeleton, StatCardSkeleton, HeroStatSkeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <div className="max-w-[1120px] mx-auto px-10 py-9 pb-20">
        <div className="mb-7">
          <div className="h-8 w-48 shimmer rounded-md" />
        </div>

        <div className="flex gap-4 items-stretch mb-8">
          <HeroStatSkeleton />
          <StatCardSkeleton />
        </div>

        <div className="mt-8">
          <div className="h-5 w-40 shimmer rounded-md mb-4" />
          <div className="rounded-[20px] border border-[#EAEFED] bg-white overflow-hidden">
            <BalanceRowSkeleton />
            <BalanceRowSkeleton />
            <BalanceRowSkeleton />
          </div>
        </div>
      </div>
    </div>
  );
}

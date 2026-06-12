import { ExpenseRowSkeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <div className="max-w-[1120px] mx-auto px-10 py-9 pb-20">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="w-11 h-11 shimmer rounded-[13px]" />
          <div className="w-[60px] h-[60px] shimmer rounded-[18px]" />
          <div className="flex-1 min-w-0 space-y-2">
            <div className="h-7 w-64 shimmer rounded-md" />
            <div className="h-3 w-40 shimmer rounded-md" />
          </div>
          <div className="flex gap-2.5">
            <div className="w-11 h-11 shimmer rounded-[13px]" />
            <div className="h-11 w-36 shimmer rounded-[14px]" />
          </div>
        </div>

        <div className="grid grid-cols-[1fr_320px] gap-6 mt-7 max-xl:grid-cols-1">
          <div className="min-w-0">
            <div className="inline-flex bg-[#EAEFED] rounded-[14px] p-[4px] gap-[4px]">
              <div className="h-9 w-24 shimmer rounded-[11px]" />
              <div className="h-9 w-24 shimmer rounded-[11px]" />
            </div>

            <div className="mt-4 rounded-[20px] border border-[#EAEFED] bg-white overflow-hidden">
              <ExpenseRowSkeleton />
              <ExpenseRowSkeleton />
              <ExpenseRowSkeleton />
              <ExpenseRowSkeleton />
            </div>
          </div>

          <div className="flex flex-col gap-4 max-xl:flex-row max-xl:overflow-x-auto">
            <div className="rounded-[20px] border border-[#EAEFED] bg-white overflow-hidden flex-1">
              <div className="bg-[var(--primary)] p-5">
                <div className="h-3 w-32 shimmer rounded-md bg-white/30" />
                <div className="h-9 w-40 shimmer rounded-md mt-2 bg-white/30" />
                <div className="h-3 w-24 shimmer rounded-md mt-1 bg-white/30" />
              </div>
              <div className="p-5 space-y-4">
                <div className="h-3 w-24 shimmer rounded-md" />
                <div className="h-6 w-32 shimmer rounded-md" />
                <div className="h-px bg-[#EAEFED]" />
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="h-8 w-8 shimmer rounded-full" />
                      <div className="h-4 flex-1 shimmer rounded-md" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

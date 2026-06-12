import { ActivityItemSkeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <div className="max-w-[1120px] mx-auto px-10 py-9 pb-20">
        <div className="mb-7">
          <div className="h-8 w-32 shimmer rounded-md" />
        </div>

        <div className="rounded-[20px] border border-[#EAEFED] bg-white overflow-hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className={i > 0 ? 'border-t border-[#EAEFED]' : ''}>
              <ActivityItemSkeleton />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

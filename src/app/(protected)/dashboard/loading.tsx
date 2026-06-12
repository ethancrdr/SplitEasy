import { DashboardSkeletons } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <div className="max-w-[1120px] mx-auto px-10 py-9 pb-20">
        <div className="mb-7">
          <div className="h-4 w-24 shimmer rounded-md" />
          <div className="h-8 w-48 shimmer rounded-md mt-2" />
        </div>
        <DashboardSkeletons />
      </div>
    </div>
  );
}

export default function Loading() {
  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <div className="max-w-[640px] mx-auto px-6 md:px-10 py-9 pb-20">
        <div className="h-8 w-48 shimmer rounded-md mb-1" />
        <div className="h-4 w-72 shimmer rounded-md mb-8" />
        <div className="flex flex-col gap-4">
          <div className="h-14 shimmer rounded-[16px]" />
          <div className="h-14 shimmer rounded-[16px]" />
          <div className="h-28 shimmer rounded-[16px]" />
          <div className="h-12 w-40 shimmer rounded-full mt-2" />
        </div>
      </div>
    </div>
  );
}

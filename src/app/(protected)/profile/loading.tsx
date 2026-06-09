export default function Loading() {
  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <div className="max-w-[720px] mx-auto px-6 md:px-10 py-9 pb-20">
        <div className="h-8 w-40 shimmer rounded-md mb-1" />
        <div className="h-4 w-64 shimmer rounded-md mb-8" />
        <div className="flex flex-col gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 shimmer rounded-[18px]" />
          ))}
        </div>
      </div>
    </div>
  );
}

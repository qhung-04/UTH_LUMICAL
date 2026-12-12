export default function Loading() {
  return (
    <div className="container-x py-10">
      <div className="h-4 w-40 animate-pulse rounded bg-soft-2" />
      <div className="mt-4 h-9 w-64 animate-pulse rounded bg-soft-2" />
      <div className="mt-6 flex flex-wrap gap-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-8 w-28 animate-pulse rounded-full bg-soft-2" />
        ))}
      </div>
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="card overflow-hidden">
            <div className="aspect-[3/4] w-full animate-pulse bg-soft-2" />
            <div className="space-y-2 p-4">
              <div className="h-4 w-3/4 animate-pulse rounded bg-soft-2" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-soft-2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

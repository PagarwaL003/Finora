export const Skeleton = ({ className = "" }) => <div className={`skeleton ${className}`} />;

export const SkeletonRows = ({ rows = 5 }) => (
  <div className="divide-y divide-line">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex items-center gap-3 px-5 py-3.5">
        <Skeleton className="size-9 rounded-lg" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3 w-1/3" />
          <Skeleton className="h-2.5 w-1/5" />
        </div>
        <Skeleton className="h-3 w-16" />
      </div>
    ))}
  </div>
);

export default Skeleton;

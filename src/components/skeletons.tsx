type ProductGridSkeletonProps = {
  count?: number;
  className?: string;
};

/** Silueta de la cuadrícula de productos mientras se cargan los datos. */
export function ProductGridSkeleton({ count = 8, className = "mt-10" }: ProductGridSkeletonProps) {
  return (
    <>
      <p role="status" className="sr-only">
        Cargando productos…
      </p>
      <ul
        aria-hidden="true"
        className={`grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4 ${className}`}
      >
        {Array.from({ length: count }, (_, index) => (
          <li key={index} className="flex flex-col gap-4 motion-safe:animate-pulse">
            <div className="aspect-square rounded-sm bg-paper-deep" />
            <div className="flex flex-col gap-2">
              <div className="h-3 w-1/3 rounded-sm bg-stone-200" />
              <div className="h-5 w-3/4 rounded-sm bg-stone-200" />
              <div className="h-4 w-1/4 rounded-sm bg-stone-200" />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
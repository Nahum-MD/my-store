type ProductGridSkeletonProps = {
  count?: number;
  /** Muestra la línea "N productos" que va arriba de los resultados del catálogo. */
  withCount?: boolean;
};

/** Silueta de la cuadrícula de productos, con las mismas medidas que el contenido real. */
export function ProductGridSkeleton({ count = 8, withCount = false }: ProductGridSkeletonProps) {
  return (
    <>
      <p role="status" className="sr-only">
        Cargando productos…
      </p>
      {withCount && (
        <div aria-hidden="true" className="mt-8 h-5 w-24 rounded-sm bg-stone-200 motion-safe:animate-pulse" />
      )}
      <ul
        aria-hidden="true"
        className={`grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4 ${
          withCount ? "mt-6" : "mt-10"
        }`}
      >
        {Array.from({ length: count }, (_, index) => (
          <li key={index} className="flex flex-col gap-4 motion-safe:animate-pulse">
            <div className="aspect-square rounded-sm bg-paper-deep" />
            <div className="flex flex-col gap-1">
              <div className="h-5 w-1/3 rounded-sm bg-stone-200" />
              <div className="h-7 w-3/4 rounded-sm bg-stone-200" />
              <div className="h-5 w-1/4 rounded-sm bg-stone-200" />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
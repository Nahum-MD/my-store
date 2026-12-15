import Form from "next/form";
import Link from "next/link";

import { SORT_OPTIONS, type CatalogFilters } from "@/lib/catalog-filters";
import type { Category } from "@/lib/products";

type CatalogFiltersFormProps = {
  filters: CatalogFilters;
  categories: Category[];
};

const fieldClass =
  "rounded-sm border border-stone-300 bg-paper px-3 py-2 text-sm transition-colors focus:border-ink focus:outline-none";

const labelClass = "flex flex-col gap-1.5";
const labelTextClass = "text-[11px] font-medium tracking-[0.14em] text-stone-500 uppercase";

function centsToPesosInput(cents: number | null): string {
  return cents === null ? "" : String(cents / 100);
}

export function CatalogFiltersForm({ filters, categories }: CatalogFiltersFormProps) {
  return (
    <Form
      // key: al cambiar la URL (por ejemplo, con "Limpiar"), React vuelve a montar
      // el formulario y los campos muestran los valores nuevos.
      key={JSON.stringify(filters)}
      action="/productos"
      className="grid gap-5 rounded-sm border border-stone-200 bg-paper-deep/60 p-5 sm:grid-cols-2 lg:grid-cols-6"
    >
      <label className={`${labelClass} lg:col-span-2`}>
        <span className={labelTextClass}>Buscar</span>
        <input
          type="search"
          name="q"
          defaultValue={filters.q}
          placeholder="Cuaderno, plumas…"
          className={fieldClass}
        />
      </label>

      <label className={labelClass}>
        <span className={labelTextClass}>Categoría</span>
        <select name="categoria" defaultValue={filters.categoria ?? ""} className={fieldClass}>
          <option value="">Todas</option>
          {categories.map((category) => (
            <option key={category.id} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
      </label>

      <label className={labelClass}>
        <span className={labelTextClass}>Precio mín. ($)</span>
        <input
          type="number"
          name="min"
          min={0}
          step={1}
          inputMode="numeric"
          defaultValue={centsToPesosInput(filters.minCents)}
          className={fieldClass}
        />
      </label>

      <label className={labelClass}>
        <span className={labelTextClass}>Precio máx. ($)</span>
        <input
          type="number"
          name="max"
          min={0}
          step={1}
          inputMode="numeric"
          defaultValue={centsToPesosInput(filters.maxCents)}
          className={fieldClass}
        />
      </label>

      <label className={labelClass}>
        <span className={labelTextClass}>Ordenar por</span>
        <select name="orden" defaultValue={filters.orden} className={fieldClass}>
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-2 lg:col-span-6">
        <label className="flex items-center gap-2 text-sm text-stone-700">
          <input
            type="checkbox"
            name="disponibles"
            value="1"
            defaultChecked={filters.soloDisponibles}
            className="size-4 accent-[var(--color-accent)]"
          />
          Solo productos disponibles
        </label>

        <div className="flex gap-3">
          <Link href="/productos" className="btn-secondary">
            Limpiar
          </Link>
          <button type="submit" className="btn-primary">
            Aplicar
          </button>
        </div>
      </div>
    </Form>
  );
}
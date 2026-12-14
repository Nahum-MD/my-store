"use client";

import Link from "next/link";
import { useActionState } from "react";

import { FormField } from "@/components/form-field";
import type { ProductFormState } from "@/lib/admin/actions";
import type { ProductFormValues } from "@/lib/validation/product";

type ProductFormProps = {
  action: (state: ProductFormState, formData: FormData) => Promise<ProductFormState>;
  categories: { id: string; name: string }[];
  initialValues: ProductFormValues;
  submitLabel: string;
};

const fieldClass =
  "rounded-md border px-3 py-2 focus:border-stone-900 focus:outline-none";

export function ProductForm({ action, categories, initialValues, submitLabel }: ProductFormProps) {
  const [state, formAction, pending] = useActionState(action, { error: null });
  const values = state.values ?? initialValues;
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} noValidate className="grid max-w-3xl gap-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <FormField label="Nombre" name="name" defaultValue={values.name} error={errors.name} />
        <FormField
          label="Slug (URL)"
          name="slug"
          defaultValue={values.slug}
          placeholder="Se genera del nombre si lo dejas vacío"
          error={errors.slug}
        />
      </div>

      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">Descripción</span>
        <textarea
          name="description"
          rows={4}
          defaultValue={values.description}
          aria-invalid={errors.description ? true : undefined}
          className={`${fieldClass} ${errors.description ? "border-red-500" : "border-stone-300"}`}
        />
        {errors.description && (
          <span className="text-xs text-red-600">{errors.description}</span>
        )}
      </label>

      <div className="grid gap-6 sm:grid-cols-3">
        <FormField
          label="Precio (MXN)"
          name="price"
          inputMode="decimal"
          placeholder="89.50"
          defaultValue={values.price}
          error={errors.price}
        />
        <FormField
          label="Existencias"
          name="stock"
          inputMode="numeric"
          defaultValue={values.stock}
          error={errors.stock}
        />
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">Categoría</span>
          <select
            name="categoryId"
            defaultValue={values.categoryId}
            aria-invalid={errors.categoryId ? true : undefined}
            className={`${fieldClass} bg-white ${errors.categoryId ? "border-red-500" : "border-stone-300"}`}
          >
            <option value="">Elige una categoría</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          {errors.categoryId && <span className="text-xs text-red-600">{errors.categoryId}</span>}
        </label>
      </div>

      <FormField
        label="URL de la imagen (opcional)"
        name="imageUrl"
        type="url"
        placeholder="https://placehold.co/800x800/png?text=Producto"
        defaultValue={values.imageUrl}
        error={errors.imageUrl}
      />

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="isActive"
          defaultChecked={values.isActive}
          className="size-4"
        />
        Visible en la tienda
      </label>

      {state.error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-stone-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-700 disabled:opacity-50"
        >
          {pending ? "Guardando…" : submitLabel}
        </button>
        <Link
          href="/admin/productos"
          className="rounded-md border border-stone-300 px-5 py-2.5 text-sm font-medium hover:bg-stone-50"
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}
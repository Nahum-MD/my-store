"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireAdmin } from "@/lib/auth";
import { canTransition, isOrderStatus, ORDER_STATUS_LABELS } from "@/lib/order-status";
import { slugify } from "@/lib/slug";
import { createClient } from "@/lib/supabase/server";
import { firstFieldErrors } from "@/lib/validation/errors";
import {
  PRODUCT_FIELDS,
  productFormSchema,
  readProductForm,
  type ProductField,
  type ProductFormValues,
} from "@/lib/validation/product";

export type ProductFormState = {
  error: string | null;
  fieldErrors?: Partial<Record<ProductField, string>>;
  values?: ProductFormValues;
};

export type OrderStatusFormState = {
  error: string | null;
  success?: boolean;
};

const isUuid = (value: unknown): value is string =>
  typeof value === "string" && z.uuid().safeParse(value).success;

// ---------- Productos ----------

async function saveProduct(productId: string | null, formData: FormData): Promise<ProductFormState> {
  await requireAdmin();

  const values = readProductForm(formData);
  // Si el slug viene vacío, lo generamos a partir del nombre.
  const input = { ...values, slug: values.slug.trim() || slugify(values.name) };

  const parsed = productFormSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: "Revisa los campos marcados.",
      fieldErrors: firstFieldErrors(parsed.error, PRODUCT_FIELDS),
      values,
    };
  }

  const data = parsed.data;
  const row = {
    name: data.name,
    slug: data.slug,
    description: data.description,
    price_cents: data.price,
    stock: data.stock,
    category_id: data.categoryId,
    image_url: data.imageUrl,
    is_active: data.isActive,
  };

  const supabase = await createClient();
  const result = productId
    ? await supabase.from("products").update(row).eq("id", productId).select("id")
    : await supabase.from("products").insert(row).select("id");

  if (result.error) {
    // 23505 = violación de restricción unique (el slug ya existe).
    if (result.error.code === "23505") {
      return {
        error: "Revisa los campos marcados.",
        fieldErrors: { slug: "Ya existe un producto con ese slug." },
        values,
      };
    }
    return { error: `No se pudo guardar: ${result.error.message}`, values };
  }

  // Si RLS bloqueara la escritura, no hay error: simplemente 0 filas afectadas.
  if (result.data.length === 0) {
    return { error: "No se encontró el producto o no tienes permiso.", values };
  }

  revalidatePath("/productos");
  revalidatePath("/productos/[slug]", "page");
  revalidatePath("/admin/productos");
  redirect("/admin/productos");
}

export async function createProduct(
  _prevState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  return saveProduct(null, formData);
}

export async function updateProduct(
  productId: string,
  _prevState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  if (!isUuid(productId)) {
    return { error: "Producto inválido." };
  }
  return saveProduct(productId, formData);
}

/**
 * Los argumentos de .bind() viajan al navegador y vuelven:
 * se pueden manipular, así que se validan como cualquier otra entrada.
 */
export async function toggleProductActive(productId: string, nextActive: boolean): Promise<void> {
  await requireAdmin();

  if (!isUuid(productId) || typeof nextActive !== "boolean") {
    return;
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("products")
    .update({ is_active: nextActive })
    .eq("id", productId);

  if (error) {
    throw new Error(`No se pudo actualizar el producto: ${error.message}`);
  }

  revalidatePath("/productos");
  revalidatePath("/productos/[slug]", "page");
  revalidatePath("/admin/productos");
}

// ---------- Pedidos ----------

export async function updateOrderStatus(
  orderId: string,
  currentStatus: string,
  _prevState: OrderStatusFormState,
  formData: FormData,
): Promise<OrderStatusFormState> {
  await requireAdmin();

  const nextStatus = formData.get("status");

  if (!isUuid(orderId) || !isOrderStatus(currentStatus) || !isOrderStatus(nextStatus)) {
    return { error: "Datos inválidos." };
  }

  if (!canTransition(currentStatus, nextStatus)) {
    return {
      error: `No se puede pasar de "${ORDER_STATUS_LABELS[currentStatus]}" a "${ORDER_STATUS_LABELS[nextStatus]}".`,
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .update({ status: nextStatus })
    .eq("id", orderId)
    .eq("status", currentStatus) // solo si nadie lo cambió mientras tanto
    .select("id");

  if (error) {
    return { error: `No se pudo actualizar: ${error.message}` };
  }
  if (data.length === 0) {
    return { error: "El pedido cambió mientras lo editabas. Recarga la página." };
  }

  revalidatePath("/admin/pedidos");
  revalidatePath(`/admin/pedidos/${orderId}`);
  revalidatePath("/pedidos", "layout");

  return { error: null, success: true };
}
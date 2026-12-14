"use client";

import { useActionState } from "react";

import type { OrderStatusFormState } from "@/lib/admin/actions";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_TRANSITIONS,
  type OrderStatus,
} from "@/lib/order-status";

type OrderStatusFormProps = {
  currentStatus: OrderStatus;
  action: (state: OrderStatusFormState, formData: FormData) => Promise<OrderStatusFormState>;
};

export function OrderStatusForm({ currentStatus, action }: OrderStatusFormProps) {
  const [state, formAction, pending] = useActionState(action, { error: null });
  const options = ORDER_STATUS_TRANSITIONS[currentStatus];

  if (options.length === 0) {
    return (
      <p className="text-sm text-stone-500">
        {state.success && "Estado actualizado. "}
        Este pedido ya está en un estado final.
      </p>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">Cambiar estado a</span>
          <select
            name="status"
            defaultValue={options[0]}
            className="rounded-md border border-stone-300 bg-white px-3 py-2"
          >
            {options.map((status) => (
              <option key={status} value={status}>
                {ORDER_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700 disabled:opacity-50"
        >
          {pending ? "Actualizando…" : "Actualizar"}
        </button>
      </div>

      {options.includes("cancelled") && (
        <p className="text-xs text-stone-500">
          Cancelar no reembolsa el pago ni repone existencias: el reembolso se hace desde Stripe.
        </p>
      )}
      {state.error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="text-sm text-green-700">
          Estado actualizado.
        </p>
      )}
    </form>
  );
}
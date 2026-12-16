import type { ComponentProps } from "react";

type FormFieldProps = ComponentProps<"input"> & {
  label: string;
  name: string;
  error?: string;
};

export function FormField({ label, name, error, className, ...inputProps }: FormFieldProps) {
  const errorId = `${name}-error`;

  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium">{label}</span>
      <input
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`rounded-sm border bg-paper px-3 py-2.5 transition-colors focus:border-ink focus:outline-none ${
          error ? "border-red-500" : "border-stone-300"
        } ${className ?? ""}`}
        {...inputProps}
      />
      {error && (
        <span id={errorId} className="text-xs text-red-600">
          {error}
        </span>
      )}
    </label>
  );
}
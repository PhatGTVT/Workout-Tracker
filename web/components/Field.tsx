import type { ReactNode } from "react";

interface FieldProps {
  label: string;
  errors?: string[];
  children: ReactNode;
}

export function Field({ label, errors, children }: FieldProps) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-medium">{label}</span>
      {children}
      {errors?.map((message) => (
        <span key={message} role="alert" className="text-red-600">
          {message}
        </span>
      ))}
    </label>
  );
}

export const inputClass = "rounded border border-zinc-300 px-3 py-2";
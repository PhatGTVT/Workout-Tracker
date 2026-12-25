"use client";

import { useActionState, useState, type FormEvent } from "react";
import { loginAction, registerAction } from "@/app/actions/auth";
import { Field, inputClass } from "@/components/Field";
import {
  formatZodErrors,
  loginSchema,
  registerSchema,
  type FieldErrors,
} from "@/lib/schemas";

interface AuthFormProps {
  mode: "login" | "register";
}

export function AuthForm({ mode }: AuthFormProps) {
  const isRegister = mode === "register";
  const [state, formAction, pending] = useActionState(
    isRegister ? registerAction : loginAction,
    {}
  );
  const [clientErrors, setClientErrors] = useState<FieldErrors | null>(null);
  const errors = clientErrors ?? state.fieldErrors ?? {};

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const schema = isRegister ? registerSchema : loginSchema;
    const parsed = schema.safeParse(data);
    if (!parsed.success) {
      event.preventDefault();
      setClientErrors(formatZodErrors(parsed.error.issues));
      return;
    }
    setClientErrors(null);
  }

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-3"
    >
      {isRegister && (
        <Field label="Tên" errors={errors.name}>
          <input name="name" defaultValue={state.values?.name} className={inputClass} />
        </Field>
      )}
      <Field label="Email" errors={errors.email}>
        <input name="email" type="email" defaultValue={state.values?.email} className={inputClass} />
      </Field>
      <Field label="Mật khẩu" errors={errors.password}>
        <input name="password" type="password" className={inputClass} />
      </Field>
      {state.error && !clientErrors && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
      >
        {pending ? "Đang gửi…" : isRegister ? "Đăng ký" : "Đăng nhập"}
      </button>
    </form>
  );
}
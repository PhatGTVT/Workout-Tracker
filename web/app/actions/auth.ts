"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { publicFetch } from "@/lib/api";
import {
  formatZodErrors,
  loginSchema,
  registerSchema,
  type FieldErrors,
} from "@/lib/schemas";

export interface AuthFormState {
  error?: string;
  fieldErrors?: FieldErrors;
  values?: { name?: string; email?: string };
}

const TOKEN_MAX_AGE_SECONDS = 60 * 60;

async function submit(
  path: "/login" | "/register",
  body: unknown,
  values: AuthFormState["values"]
): Promise<AuthFormState> {
  const result = await publicFetch<{ token: string }>(path, {
    method: "POST",
    body: JSON.stringify(body),
  });
  if (!result.ok) {
    return { error: result.data.error, fieldErrors: result.data.details, values };
  }

  (await cookies()).set("token", result.data.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TOKEN_MAX_AGE_SECONDS,
  });
  redirect("/");
}

export async function registerAction(
  _state: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const values = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
  };
  const parsed = registerSchema.safeParse({
    ...values,
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { fieldErrors: formatZodErrors(parsed.error.issues), values };
  }
  return submit("/register", parsed.data, values);
}

export async function loginAction(
  _state: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const values = { email: String(formData.get("email") ?? "") };
  const parsed = loginSchema.safeParse({
    ...values,
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { fieldErrors: formatZodErrors(parsed.error.issues), values };
  }
  return submit("/login", parsed.data, values);
}

export async function logoutAction() {
  (await cookies()).delete("token");
  redirect("/login");
}
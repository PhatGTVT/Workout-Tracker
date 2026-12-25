import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export interface ApiError {
  error: string;
  details?: Record<string, string[]>;
}

export type ApiResult<T> =
  | { ok: true; status: number; data: T }
  | { ok: false; status: number; data: ApiError };

export async function getToken(): Promise<string | undefined> {
  return (await cookies()).get("token")?.value;
}

export async function requireToken(): Promise<string> {
  const token = await getToken();
  if (!token) redirect("/login");
  return token;
}

async function request<T>(
  path: string,
  init: RequestInit,
  token?: string
): Promise<ApiResult<T>> {
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  try {
    const res = await fetch(`${process.env.API_URL}${path}`, {
      ...init,
      headers,
      cache: "no-store",
    });
    const data = res.status === 204 ? null : await res.json();
    return { ok: res.ok, status: res.status, data } as ApiResult<T>;
  } catch {
    return {
      ok: false,
      status: 503,
      data: { error: "Không kết nối được API, thử lại sau" },
    };
  }
}

export function publicFetch<T>(path: string, init: RequestInit = {}) {
  return request<T>(path, init);
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {}
): Promise<ApiResult<T>> {
  const result = await request<T>(path, init, await requireToken());
  if (result.status === 401) redirect("/login");
  return result;
}
import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Tên phải có ít nhất 2 ký tự")
    .max(60, "Tên tối đa 60 ký tự"),
  email: z.string().trim().email("Email không đúng định dạng"),
  password: z
    .string()
    .min(8, "Mật khẩu phải có ít nhất 8 ký tự")
    .max(72, "Mật khẩu tối đa 72 ký tự"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Email không đúng định dạng"),
  password: z.string().min(1, "Vui lòng nhập mật khẩu"),
});

export function formatZodErrors(
  issues: z.ZodIssue[]
): Record<string, string[]> {
  const details: Record<string, string[]> = {};
  for (const issue of issues) {
    const field = issue.path.join(".") || "body";
    if (!details[field]) {
      details[field] = [];
    }
    details[field].push(issue.message);
  }
  return details;
}

export type FieldErrors = Record<string, string[]>;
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

export const workoutFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Tiêu đề không được để trống")
    .max(120, "Tiêu đề tối đa 120 ký tự"),
  comment: z.string().trim().max(1000, "Ghi chú tối đa 1000 ký tự"),
  scheduledAt: z.string().min(1, "Chọn ngày giờ tập"),
  status: z.enum(["pending", "completed"]).optional(),
  exercises: z
    .array(
      z.object({
        exerciseId: z.string().min(1, "Chọn bài tập"),
        sets: z.coerce.number().int("Số hiệp phải là số nguyên").min(1, "Ít nhất 1 hiệp").max(20, "Tối đa 20 hiệp"),
        repetitions: z.coerce.number().int("Số lần phải là số nguyên").min(1, "Ít nhất 1 lần").max(100, "Tối đa 100 lần"),
        weightKg: z.coerce.number().min(0, "Mức tạ không được âm").max(500, "Mức tạ tối đa 500 kg"),
      })
    )
    .min(1, "Cần ít nhất 1 bài tập")
    .max(20, "Tối đa 20 bài tập"),
});
import { z } from "zod";

export const workoutExerciseSchema = z.object({
  exerciseId: z.uuid("Bài tập không hợp lệ"),
  sets: z.number().int("Số hiệp phải là số nguyên").min(1, "Ít nhất 1 hiệp").max(20, "Tối đa 20 hiệp"),
  repetitions: z.number().int("Số lần phải là số nguyên").min(1, "Ít nhất 1 lần").max(100, "Tối đa 100 lần"),
  weightKg: z.number().min(0, "Mức tạ không được âm").max(500, "Mức tạ tối đa 500 kg").default(0),
});

export const createWorkoutSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Tiêu đề không được để trống")
    .max(120, "Tiêu đề tối đa 120 ký tự"),
  comment: z.string().trim().max(1000, "Ghi chú tối đa 1000 ký tự").default(""),
  scheduledAt: z.iso.datetime({
    offset: true,
    message: "Ngày giờ phải theo ISO 8601, có múi giờ",
  }),
  exercises: z
    .array(workoutExerciseSchema)
    .min(1, "Cần ít nhất 1 bài tập")
    .max(20, "Tối đa 20 bài tập"),
});

export const updateWorkoutSchema = createWorkoutSchema.extend({
  status: z.enum(["pending", "completed"], "Trạng thái không hợp lệ").optional(),
});

export type CreateWorkoutInput = z.infer<typeof createWorkoutSchema>;
export type UpdateWorkoutInput = z.infer<typeof updateWorkoutSchema>;
export const listWorkoutsQuerySchema = z.object({
  status: z.enum(["pending", "completed"], "Trạng thái không hợp lệ").default("pending"),
  page: z.coerce
    .number()
    .int("Trang phải là số nguyên")
    .min(1, "Trang tối thiểu là 1")
    .default(1),
  limit: z.coerce
    .number()
    .int("Giới hạn phải là số nguyên")
    .min(1, "Giới hạn tối thiểu là 1")
    .max(100, "Giới hạn tối đa là 100")
    .default(10),
});

export const reportQuerySchema = z
  .object({
    from: z.iso.date("Ngày bắt đầu phải có dạng YYYY-MM-DD").optional(),
    to: z.iso.date("Ngày kết thúc phải có dạng YYYY-MM-DD").optional(),
  })
  .refine((q) => !q.from || !q.to || q.from <= q.to, {
    message: "Ngày kết thúc phải sau ngày bắt đầu",
    path: ["to"],
  });
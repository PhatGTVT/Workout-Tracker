import bcrypt from "bcrypt";
import { Router } from "express";
import { AppError } from "../errors/app-error";
import { signAccessToken } from "../lib/jwt";
import {
  formatZodErrors,
  loginSchema,
  registerSchema,
} from "../schemas/auth-schema";
import { createUser, findUserByEmail } from "../db/user-repository";

export const authRouter = Router();

const BCRYPT_SALT_ROUNDS = 10;

authRouter.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(
      400,
      "Dữ liệu đăng ký không hợp lệ",
      formatZodErrors(parsed.error.issues)
    );
  }

  const { name, email, password } = parsed.data;
  const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
  const user = await createUser({ name, email, passwordHash });
  if (!user) {
    throw new AppError(409, "Email đã được sử dụng");
  }
  const token = signAccessToken({ sub: user.id, email: user.email });

  res.status(201).json({ token });
});

authRouter.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(
      400,
      "Dữ liệu đăng nhập không hợp lệ",
      formatZodErrors(parsed.error.issues)
    );
  }

  const { email, password } = parsed.data;
  const user = await findUserByEmail(email);
  if (!user) {
    throw new AppError(401, "Email hoặc mật khẩu không đúng");
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AppError(401, "Email hoặc mật khẩu không đúng");
  }

  const token = signAccessToken({ sub: user.id, email: user.email });

  res.status(200).json({ token });
});
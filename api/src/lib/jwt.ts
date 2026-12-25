import jwt from "jsonwebtoken";
import { AppError } from "../errors/app-error";

export interface AuthTokenPayload {
  sub: string;
  email: string;
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new AppError(500, "Thiếu cấu hình JWT_SECRET trên server");
  }
  return secret;
}

export function signAccessToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: "1h" });
}

export function verifyAccessToken(token: string): AuthTokenPayload {
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    if (
      typeof decoded !== "object" ||
      decoded === null ||
      typeof decoded.sub !== "string" ||
      typeof decoded.email !== "string"
    ) {
      throw new AppError(401, "Token không hợp lệ");
    }
    return { sub: decoded.sub, email: decoded.email };
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(401, "Token không hợp lệ hoặc đã hết hạn");
  }
}
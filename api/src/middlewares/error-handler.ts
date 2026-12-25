import type { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/app-error";

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  void _req;
  void _next;

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
    return;
  }

  if (err instanceof SyntaxError && "body" in err) {
    res.status(400).json({
      error: "Dữ liệu JSON không đúng định dạng",
    });
    return;
  }

  console.error("Unhandled error:", err);
  res.status(500).json({
    error: "Lỗi hệ thống nội bộ",
  });
}
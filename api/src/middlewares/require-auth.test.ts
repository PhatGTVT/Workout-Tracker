import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, test } from "node:test";
import type { Response } from "express";
import { AppError } from "../errors/app-error";
import {
  getAuthUser,
  requireAuth,
  type AuthenticatedRequest,
} from "./require-auth";

function requestWith(authorization?: string): AuthenticatedRequest {
  return {
    headers: authorization === undefined ? {} : { authorization },
  } as AuthenticatedRequest;
}

function isAppError(statusCode: number, message?: string) {
  return (err: unknown) =>
    err instanceof AppError &&
    err.statusCode === statusCode &&
    (message === undefined || err.message === message);
}

let originalSecret: string | undefined;

beforeEach(() => {
  originalSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = "bi-mat-de-test";
});

afterEach(() => {
  if (originalSecret === undefined) delete process.env.JWT_SECRET;
  else process.env.JWT_SECRET = originalSecret;
});

describe("requireAuth, các nhánh bị chặn trước khi chạm database", () => {
  const res = {} as Response;
  const next = () => assert.fail("next không được gọi");

  test("không có header Authorization", async () => {
    await assert.rejects(
      requireAuth(requestWith(), res, next),
      isAppError(401, "Thiếu token xác thực")
    );
  });

  test("header không bắt đầu bằng Bearer", async () => {
    await assert.rejects(
      requireAuth(requestWith("Basic abc"), res, next),
      isAppError(401, "Thiếu token xác thực")
    );
  });

  test("Bearer nhưng token rỗng", async () => {
    await assert.rejects(
      requireAuth(requestWith("Bearer    "), res, next),
      isAppError(401, "Thiếu token xác thực")
    );
  });

  test("token không hợp lệ", async () => {
    await assert.rejects(
      requireAuth(requestWith("Bearer abc.def.ghi"), res, next),
      isAppError(401)
    );
  });
});

describe("getAuthUser", () => {
  test("trả user đã gắn vào request", () => {
    const req = { user: { id: "u1", email: "a@x.com" } } as AuthenticatedRequest;
    assert.deepEqual(getAuthUser(req), { id: "u1", email: "a@x.com" });
  });

  test("request chưa đăng nhập thì ném 401", () => {
    assert.throws(
      () => getAuthUser({} as AuthenticatedRequest),
      isAppError(401, "Chưa đăng nhập")
    );
  });
});
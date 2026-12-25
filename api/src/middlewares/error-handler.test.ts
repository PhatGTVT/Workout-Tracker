import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, mock, test } from "node:test";
import type { Request, Response } from "express";
import { AppError } from "../errors/app-error";
import { errorHandler } from "./error-handler";

function fakeResponse() {
  const captured: { status?: number; body?: unknown } = {};
  const res = {
    status(code: number) {
      captured.status = code;
      return res;
    },
    json(body: unknown) {
      captured.body = body;
      return res;
    },
  };
  return { res: res as unknown as Response, captured };
}

function run(err: unknown) {
  const { res, captured } = fakeResponse();
  errorHandler(err, {} as Request, res, () => undefined);
  return captured;
}

describe("errorHandler", () => {
  beforeEach(() => {
    mock.method(console, "error", () => undefined);
  });

  afterEach(() => {
    mock.restoreAll();
  });

  test("AppError trả đúng mã và thông báo", () => {
    const captured = run(new AppError(404, "Không tìm thấy todo"));
    assert.equal(captured.status, 404);
    assert.deepEqual(captured.body, { error: "Không tìm thấy todo" });
  });

  test("AppError có details thì details đi kèm trong phản hồi", () => {
    const captured = run(
      new AppError(400, "Dữ liệu không hợp lệ", { name: ["Quá ngắn"] })
    );
    assert.equal(captured.status, 400);
    assert.deepEqual(captured.body, {
      error: "Dữ liệu không hợp lệ",
      details: { name: ["Quá ngắn"] },
    });
  });

  test("lỗi lạ trả 500 và không để lộ nội dung lỗi", () => {
    const captured = run(new Error("mật khẩu db là hunter2"));
    assert.equal(captured.status, 500);
    assert.deepEqual(captured.body, { error: "Lỗi hệ thống nội bộ" });
  });

    test("JSON sai cú pháp trả 400 thay vì 500", () => {
    const syntaxErr = Object.assign(new SyntaxError("Unexpected token"), {
      status: 400,
      body: "{bad json",
    });
    const captured = run(syntaxErr);
    assert.equal(captured.status, 400);
    assert.deepEqual(captured.body, {
      error: "Dữ liệu JSON không đúng định dạng",
    });
  });
});
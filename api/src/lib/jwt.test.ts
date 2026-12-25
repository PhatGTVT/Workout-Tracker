import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, test } from "node:test";
import jwt from "jsonwebtoken";
import { AppError } from "../errors/app-error";
import { signAccessToken, verifyAccessToken } from "./jwt";

const payload = { sub: "11111111-1111-4111-8111-111111111111", email: "a@x.com" };

function isAppError(statusCode: number) {
  return (err: unknown) =>
    err instanceof AppError && err.statusCode === statusCode;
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

describe("signAccessToken và verifyAccessToken", () => {
  test("ký rồi xác thực trả lại đúng sub và email", () => {
    const token = signAccessToken(payload);
    assert.deepEqual(verifyAccessToken(token), payload);
  });

  test("token hết hạn 1 giờ sau khi ký", () => {
    const decoded = jwt.decode(signAccessToken(payload));
    assert.ok(decoded && typeof decoded === "object");
    assert.equal(decoded.exp! - decoded.iat!, 3600);
  });

  test("từ chối token ký bằng khoá khác", () => {
    const forged = jwt.sign(payload, "khoa-khac");
    assert.throws(() => verifyAccessToken(forged), isAppError(401));
  });

  test("từ chối token đã hết hạn", () => {
    const expired = jwt.sign(payload, "bi-mat-de-test", { expiresIn: -10 });
    assert.throws(() => verifyAccessToken(expired), isAppError(401));
  });

  test("từ chối token bị sửa nội dung", () => {
    const [header, , signature] = signAccessToken(payload).split(".");
    const body = Buffer.from(
      JSON.stringify({ sub: "kẻ-khác", email: "a@x.com" })
    ).toString("base64url");
    assert.throws(
      () => verifyAccessToken(`${header}.${body}.${signature}`),
      isAppError(401)
    );
  });

  test("từ chối token hợp lệ nhưng thiếu sub", () => {
    const noSub = jwt.sign({ email: "a@x.com" }, "bi-mat-de-test");
    assert.throws(() => verifyAccessToken(noSub), isAppError(401));
  });

  test("từ chối chuỗi không phải JWT", () => {
    assert.throws(() => verifyAccessToken("abc"), isAppError(401));
  });

  test("thiếu JWT_SECRET thì báo lỗi 500 của server", () => {
    delete process.env.JWT_SECRET;
    assert.throws(() => signAccessToken(payload), isAppError(500));
  });
});
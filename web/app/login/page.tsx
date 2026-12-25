import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";

export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">Đăng nhập</h1>
      <AuthForm mode="login" />
      <p className="text-sm">
        Chưa có tài khoản?{" "}
        <Link href="/register" className="text-blue-600 underline">
          Đăng ký
        </Link>
      </p>
    </main>
  );
}
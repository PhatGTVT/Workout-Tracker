import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";

export default function RegisterPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">Đăng ký</h1>
      <AuthForm mode="register" />
      <p className="text-sm">
        Đã có tài khoản?{" "}
        <Link href="/login" className="text-blue-600 underline">
          Đăng nhập
        </Link>
      </p>
    </main>
  );
}
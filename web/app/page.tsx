import { logoutAction } from "@/app/actions/auth";
import { requireToken } from "@/lib/api";

export default async function HomePage() {
  await requireToken();
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-6">
      <p>Đã đăng nhập</p>
      <form action={logoutAction}>
        <button className="rounded border px-3 py-2">Đăng xuất</button>
      </form>
    </main>
  );
}
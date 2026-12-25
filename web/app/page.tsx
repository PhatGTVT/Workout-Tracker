import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import { apiFetch } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { WorkoutListResponse, WorkoutStatus } from "@/lib/types";

const TABS: { status: WorkoutStatus; label: string }[] = [
  { status: "pending", label: "Sắp tới" },
  { status: "completed", label: "Đã tập" },
];

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const query = await searchParams;
  const status: WorkoutStatus = query.status === "completed" ? "completed" : "pending";
  const page = Math.max(1, Number(query.page) || 1);
  const result = await apiFetch<WorkoutListResponse>(
    `/workouts?status=${status}&page=${page}&limit=10`
  );

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-6">
      <header className="flex items-center gap-3">
        <h1 className="mr-auto text-2xl font-semibold">Workout của tôi</h1>
        <Link href="/workouts/new" className="rounded bg-blue-600 px-3 py-2 text-white">
          Tạo workout
        </Link>
        <Link href="/reports" className="underline">Báo cáo</Link>
        <form action={logoutAction}>
          <button className="rounded border px-3 py-2">Đăng xuất</button>
        </form>
      </header>

      <nav className="flex gap-2">
        {TABS.map((tab) => (
          <Link
            key={tab.status}
            href={`/?status=${tab.status}`}
            className={`rounded px-3 py-1 ${tab.status === status ? "bg-zinc-800 text-white" : "border"}`}
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      {!result.ok ? (
        <p role="alert" className="text-red-600">{result.data.error}</p>
      ) : result.data.data.length === 0 ? (
        <p>Chưa có workout nào</p>
      ) : (
        <>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b">
                <th className="py-2">Tiêu đề</th>
                <th>Ngày giờ</th>
                <th>Số bài</th>
              </tr>
            </thead>
            <tbody>
              {result.data.data.map((workout) => (
                <tr key={workout.id} className="border-b">
                  <td className="py-2">
                    <Link href={`/workouts/${workout.id}`} className="text-blue-600 underline">
                      {workout.title}
                    </Link>
                  </td>
                  <td>{formatDateTime(workout.scheduledAt)}</td>
                  <td>{workout.exercises.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex gap-3 text-sm">
            {page > 1 && <Link href={`/?status=${status}&page=${page - 1}`}>← Trang trước</Link>}
            <span>Trang {page}</span>
            {page * result.data.limit < result.data.total && (
              <Link href={`/?status=${status}&page=${page + 1}`}>Trang sau →</Link>
            )}
          </div>
        </>
      )}
    </main>
  );
}
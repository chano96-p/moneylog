import type { ReactNode } from "react";
import type { Stat } from "./stat-strip";

/** 카드 하나를 칸으로 나눈 요약 수치 */
export function StatCard({
  items,
}: {
  items: (Stat & { badge?: ReactNode })[];
}) {
  return (
    <dl className="flex divide-x rounded-xl border bg-card">
      {items.map((item) => (
        <div key={item.label} className="min-w-0 flex-1 px-5 py-4">
          <dt className="flex items-center justify-between text-[13px] text-muted-foreground">
            {item.label}
            {item.badge}
          </dt>
          <dd
            className={`mt-1 text-[20px] font-semibold tracking-[-0.02em] tabular-nums ${item.className ?? "text-foreground"}`}
          >
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

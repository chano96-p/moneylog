import Link from "next/link";
import { Icon } from "@/components/common/icon";
import { type CategoryTotal, totalsByCategory } from "@/lib/aggregate";
import { categoryColor } from "@/lib/constants";
import { formatAmount } from "@/lib/format";
import type { TransactionWithCategory } from "@/lib/types";

const MAX_SLICES = 6;

type Slice = { id: string; name: string; color: string; value: number };

/** 합이 정확히 100이 되도록 배분 (최대잔차법) */
function toPercents(values: number[], total: number) {
  if (total <= 0) return values.map(() => 0);

  const raw = values.map((v) => (v / total) * 100);
  const result = raw.map(Math.floor);
  let remainder = 100 - result.reduce((a, b) => a + b, 0);

  // 소수부가 큰 순서로 1%씩 나눠줌
  const byFraction = raw
    .map((r, i) => ({ i, frac: r - Math.floor(r) }))
    .sort((a, b) => b.frac - a.frac);

  for (const { i } of byFraction) {
    if (remainder <= 0) break;
    result[i] += 1;
    remainder -= 1;
  }
  return result;
}

/** 상위 5개 + 나머지를 '기타'로 합침 */
function toSlices(totals: CategoryTotal[]): Slice[] {
  const slices = totals.map((t) => ({
    id: t.id,
    name: t.name,
    color: categoryColor(t.color),
    value: t.total, // ← total → value 이름만 맞춤
  }));

  if (slices.length <= MAX_SLICES) return slices;

  const top = slices.slice(0, MAX_SLICES - 1);
  const rest = slices.slice(MAX_SLICES - 1);
  return [
    ...top,
    {
      id: "etc",
      name: "기타",
      color: categoryColor(),
      value: rest.reduce((sum, s) => sum + s.value, 0),
    },
  ];
}

export function CategoryExpenseCard({
  transactions,
}: {
  transactions: TransactionWithCategory[];
}) {
  const slices = toSlices(totalsByCategory(transactions, "expense"));
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const max = Math.max(...slices.map((s) => s.value));
  const percents = toPercents(
    slices.map((s) => s.value),
    total,
  );

  return (
    <section className="flex flex-col rounded-xl border bg-card p-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold text-foreground">
          카테고리별 지출
        </h2>
        <Link
          href="/reports"
          className="flex items-center gap-0.5 text-[13px] text-muted-foreground hover:text-gray-700"
        >
          리포트
          <Icon name="chevron_right" size={16} color="currentColor" />
        </Link>
      </div>

      {total === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 py-14">
          <Icon name="donut_small" size={36} color="var(--gray-300)" />
          <p className="text-[14px] font-medium text-muted-foreground">
            이번 달 지출이 없어요
          </p>
        </div>
      ) : (
        <ul className="mt-2">
          {slices.map((slice, i) => (
            <li
              key={slice.id}
              className="flex h-12 items-center gap-3 text-[14px]"
            >
              <span
                title={slice.name}
                className="w-20 shrink-0 truncate text-foreground"
              >
                {slice.name}
              </span>
              <span className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-gray-100">
                <span
                  className="block h-full rounded-full"
                  style={{
                    width: `${(slice.value / max) * 100}%`,
                    backgroundColor: slice.color,
                  }}
                />
              </span>
              <span className="w-24 shrink-0 text-right font-medium text-foreground tabular-nums">
                {formatAmount(slice.value)}
              </span>
              <span className="w-9 shrink-0 text-right text-[13px] text-muted-foreground tabular-nums">
                {percents[i]}%
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

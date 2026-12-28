import { Icon } from "@/components/common/icon";
import type { CategoryTotal } from "@/lib/aggregate";
import { categoryColor } from "@/lib/constants";
import { formatAmount } from "@/lib/format";
import type { TransactionType } from "@/lib/types";

type CategoryRankingProps = {
  title?: string;
  totals: CategoryTotal[];
  previousTotals: Map<string, number>;
  type: TransactionType;
};

export function CategoryRanking({
  title = "카테고리 순위",
  totals,
  previousTotals,
  type,
}: CategoryRankingProps) {
  const max = totals[0]?.total ?? 0;

  return (
    <section className="rounded-xl border bg-card p-6">
      <h2 className="text-[15px] font-semibold text-foreground">{title}</h2>

      {totals.length === 0 && (
        <p className="mt-4 text-[13px] text-muted-foreground">
          아직 내역이 없어요.
        </p>
      )}

      <ul className="mt-4 flex flex-col">
        {totals.map((item, i) => {
          const prev = previousTotals.get(item.id);
          const diffRatio = prev ? (item.total - prev) / prev : null;

          const percent =
            diffRatio === null ? null : Math.round(diffRatio * 100);
          // 지출만 줄어야 좋고, 수입·저축은 늘어야 좋음
          const good =
            percent === null
              ? false
              : type !== "expense"
                ? percent > 0
                : percent < 0;

          return (
            <li
              key={item.id}
              className="flex items-center gap-3 border-b border-line-soft py-3 last:border-b-0"
            >
              <span className="w-3 shrink-0 text-[13px] text-muted-foreground tabular-nums">
                {i + 1}
              </span>

              <Icon
                name={item.icon}
                size={19}
                color={categoryColor(item.color)}
              />

              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-[13px] text-foreground">
                    {item.name}
                  </span>
                  <span className="shrink-0 text-[13px] font-medium text-foreground tabular-nums">
                    {formatAmount(item.total)}원
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${max > 0 ? (item.total / max) * 100 : 0}%`,
                      backgroundColor: categoryColor(item.color),
                    }}
                  />
                </div>
              </div>

              <span className="min-w-11 shrink-0 text-right text-[12px] font-medium tabular-nums">
                {percent === null || percent === 0 ? (
                  <span className="text-gray-300">—</span>
                ) : (
                  <span className={good ? "text-income" : "text-expense"}>
                    {percent > 0 ? "▲" : "▼"}
                    {Math.abs(percent)}%
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

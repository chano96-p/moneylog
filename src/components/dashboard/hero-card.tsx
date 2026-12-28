import { format, parse, subMonths } from "date-fns";
import { StatStrip } from "@/components/common/stat-strip";
import { formatAmount } from "@/lib/format";
import type { MonthlyTotal } from "@/lib/queries/transactions";
import type { TransactionWithCategory } from "@/lib/types";

type HeroCardProps = {
  month: string; // 'YYYY-MM'
  transactions: TransactionWithCategory[]; // 해당 월 전체
  monthlyTotals: MonthlyTotal[]; // 전월 비교용
  budget: number; // 한도 (budgetUsage 결과)
  budgetSpent: number; // 한도와 같은 범위의 사용액 (budgetUsage 결과)
};

export function HeroCard({
  month,
  transactions,
  monthlyTotals,
  budget,
  budgetSpent,
}: HeroCardProps) {
  const income = transactions
    .filter((tx) => tx.type === "income")
    .reduce((sum, tx) => sum + tx.amount, 0);
  const expense = transactions
    .filter((tx) => tx.type === "expense")
    .reduce((sum, tx) => sum + tx.amount, 0);
  const saving = transactions
    .filter((tx) => tx.type === "saving")
    .reduce((sum, tx) => sum + tx.amount, 0);
  // 잔액 = 이번 달 쓸 수 있는 남은 돈. 저축은 이미 묶인 돈이라 차감
  const balance = income - expense - saving;

  // 전월 데이터가 0이면 비교 무의미
  const prevMonth = format(
    subMonths(parse(month, "yyyy-MM", new Date()), 1),
    "yyyy-MM",
  );
  const prevExpense = monthlyTotals.find((m) => m.month === prevMonth)?.total;
  const diff = prevExpense ? expense - prevExpense : null;

  const ratio = budget > 0 ? budgetSpent / budget : null;
  const remaining = budget - budgetSpent;

  return (
    <section className="py-2">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div>
          <p className="text-[13px] text-muted-foreground">총 지출</p>
          <p className="flex items-baseline gap-1">
            <span className="text-[48px] leading-tight font-semibold tracking-[-0.035em] text-foreground tabular-nums">
              {formatAmount(expense)}
            </span>
            <span className="text-[22px] font-medium text-muted-foreground">
              원
            </span>
          </p>
          {!!diff && (
            <p className="text-[13px] text-muted-foreground">
              지난달보다 {formatAmount(Math.abs(diff))}원{" "}
              {diff < 0 ? "적게" : "더"} 썼어요
            </p>
          )}
        </div>

        <div className="ml-auto">
          <StatStrip
            items={[
              {
                label: "수입",
                value: formatAmount(income),
                className: "text-income",
              },
              { label: "저축", value: formatAmount(saving) },
              { label: "잔액", value: formatAmount(balance) },
            ]}
          />
        </div>
      </div>

      {/* 예산 진행 — 미설정이면 렌더 안 함 */}
      {ratio !== null && (
        <div className="mt-5">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
            <div
              className={`h-full rounded-full ${remaining < 0 ? "bg-expense" : "bg-primary"}`}
              style={{ width: `${Math.min(ratio, 1) * 100}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[13px] text-muted-foreground tabular-nums">
            <p>
              예산 {formatAmount(budget)}원 중 {Math.round(ratio * 100)}% 사용
            </p>
            <p
              className={remaining < 0 ? "font-medium text-expense" : undefined}
            >
              {remaining < 0
                ? `예산 초과 ${formatAmount(-remaining)}원`
                : `${formatAmount(remaining)}원 남음`}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

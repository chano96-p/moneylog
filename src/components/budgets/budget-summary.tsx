import { format, parse } from "date-fns";
import { StatStrip } from "@/components/common/stat-strip";
import { formatAmount } from "@/lib/format";

export function BudgetSummary({
  month,
  budget,
  spent,
  budgetLabel,
}: {
  month: string;
  budget: number;
  spent: number;
  budgetLabel: string;
}) {
  const ratio = budget > 0 ? spent / budget : 0;
  const remaining = budget - spent;
  const percent = Math.round(ratio * 100);
  const over = remaining < 0;
  const monthLabel = format(parse(month, "yyyy-MM", new Date()), "M월");

  return (
    <section className="rounded-xl border bg-card p-6">
      <div className="flex items-end justify-between gap-6">
        <div>
          <p className="text-[13px] text-muted-foreground">사용한 금액</p>
          <p className="text-[30px] leading-tight font-semibold tracking-[-0.03em] text-foreground tabular-nums">
            {formatAmount(spent)}원
          </p>
        </div>
        <StatStrip
          items={[
            {
              label: `${monthLabel} ${budgetLabel}`,
              value: `${formatAmount(budget)}원`,
            },
            {
              label: over ? "초과한 금액" : "남은 예산",
              value: `${formatAmount(Math.abs(remaining))}원`,
              className: over ? "text-expense" : undefined,
            },
          ]}
        />
      </div>

      <div className="mt-5 flex items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100">
          <div
            className={`h-full rounded-full ${over ? "bg-expense" : "bg-primary"}`}
            style={{ width: `${Math.min(ratio, 1) * 100}%` }}
          />
        </div>
        <span
          className={`text-[13px] font-medium tabular-nums ${over ? "text-expense" : "text-foreground"}`}
        >
          {percent}% 사용
        </span>
      </div>
    </section>
  );
}

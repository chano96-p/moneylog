import { StatCard } from "@/components/common/stat-card";
import { AMOUNT_COLOR, TRANSACTION_TYPE_LABEL } from "@/lib/constants";
import { formatAmount } from "@/lib/format";
import type { TransactionType } from "@/lib/types";

type Sums = Record<TransactionType, number>;

type ReportSummaryCardsProps = {
  sums: Sums;
  prevSums: Sums;
  /** "지난달" | "작년" */
  compareLabel: string;
};

/** 수입/지출/저축/잔액 4칸 + 전기 대비 배지 */
export function ReportSummaryCards({
  sums,
  prevSums,
  compareLabel,
}: ReportSummaryCardsProps) {
  const balance = sums.income - sums.expense - sums.saving;

  return (
    <StatCard
      items={[
        ...(["income", "expense", "saving"] as const).map((t) => ({
          label: `총 ${TRANSACTION_TYPE_LABEL[t]}`,
          value: `${formatAmount(sums[t])}원`,
          className: AMOUNT_COLOR[t],
          badge: (
            <DiffBadge
              current={sums[t]}
              previous={prevSums[t]}
              moreIsGood={t !== "expense"}
              compareLabel={compareLabel}
            />
          ),
        })),
        { label: "잔액", value: `${formatAmount(balance)}원` },
      ]}
    />
  );
}

function DiffBadge({
  current,
  previous,
  moreIsGood,
  compareLabel,
}: {
  current: number;
  previous: number;
  moreIsGood: boolean;
  compareLabel: string;
}) {
  if (previous <= 0) return null;
  const percent = Math.round(((current - previous) / previous) * 100);
  if (percent === 0) return null;

  const up = percent > 0;
  const good = moreIsGood ? up : !up;

  return (
    <span
      className={`text-[12px] font-medium ${good ? "text-income" : "text-expense"}`}
      title={`${compareLabel} 대비`}
    >
      {up ? "▲" : "▼"} {Math.abs(percent)}%
    </span>
  );
}

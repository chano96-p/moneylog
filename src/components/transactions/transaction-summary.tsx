import { StatStrip } from "@/components/common/stat-strip";
import { formatAmount } from "@/lib/format";
import type { TransactionType, TransactionWithCategory } from "@/lib/types";

export function TransactionSummary({
  transactions,
  showBalance,
}: {
  transactions: TransactionWithCategory[];
  /** 필터가 걸리면 수입−지출−저축이 실제 잔액이 아니므로 숨긴다 */
  showBalance: boolean;
}) {
  const sum = (type: TransactionType) =>
    transactions
      .filter((tx) => tx.type === type)
      .reduce((total, tx) => total + tx.amount, 0);

  const income = sum("income");
  const expense = sum("expense");
  const saving = sum("saving");

  return (
    <StatStrip
      items={[
        { label: "지출", value: formatAmount(expense) },
        {
          label: "수입",
          value: formatAmount(income),
          className: "text-income",
        },
        { label: "저축", value: formatAmount(saving) },
        ...(showBalance
          ? [
              {
                label: "잔액",
                value: formatAmount(income - expense - saving),
              },
            ]
          : []),
      ]}
    />
  );
}

import { LedgerRow } from "@/components/common/ledger-row";
import { formatDateShort } from "@/lib/format";
import type { TransactionWithCategory } from "@/lib/types";

type TransactionRowProps = {
  transaction: TransactionWithCategory;
  hideDate?: boolean;
  onSelect?: (tx: TransactionWithCategory) => void;
};

export function TransactionRow({
  transaction: tx,
  hideDate,
  onSelect,
}: TransactionRowProps) {
  return (
    <LedgerRow
      dateLabel={formatDateShort(tx.date)}
      hideDate={hideDate}
      title={tx.memo?.trim() || tx.category?.name || "거래"}
      tags={[
        ...(tx.recurring_rule_id ? ["반복"] : []),
        ...(tx.type === "saving" ? ["저축"] : []),
      ]}
      category={tx.category}
      type={tx.type}
      amount={tx.amount}
      onSelect={onSelect && (() => onSelect(tx))}
    />
  );
}

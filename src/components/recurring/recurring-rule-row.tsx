import { LedgerRow } from "@/components/common/ledger-row";
import type { RecurringRuleWithCategory } from "@/lib/types";

type RecurringRuleRowProps = {
  rule: RecurringRuleWithCategory;
  onSelect: (rule: RecurringRuleWithCategory) => void;
};

export function RecurringRuleRow({ rule, onSelect }: RecurringRuleRowProps) {
  return (
    <LedgerRow
      dateLabel={`매월 ${rule.day_of_month}일`}
      title={rule.memo?.trim() || rule.category?.name || "반복 거래"}
      tags={[
        ...(rule.type === "saving" ? ["저축"] : []),
        ...(rule.is_active ? [] : ["중지됨"]),
      ]}
      category={rule.category}
      type={rule.type}
      amount={rule.amount}
      dimmed={!rule.is_active}
      onSelect={() => onSelect(rule)}
    />
  );
}

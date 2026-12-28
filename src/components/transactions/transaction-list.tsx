"use client";

import { useState } from "react";
import { TransactionFormModal } from "@/components/transactions/transaction-form-modal";
import { TransactionRow } from "@/components/transactions/transaction-row";
import type { Category, TransactionWithCategory } from "@/lib/types";

export function TransactionList({
  transactions,
  categories,
}: {
  transactions: TransactionWithCategory[]; // 날짜 내림차순
  categories: Category[];
}) {
  const [editing, setEditing] = useState<TransactionWithCategory | null>(null);

  return (
    <>
      <ul>
        {transactions.map((tx, i) => (
          <TransactionRow
            key={tx.id}
            transaction={tx}
            hideDate={transactions[i - 1]?.date === tx.date}
            onSelect={setEditing}
          />
        ))}
      </ul>

      <TransactionFormModal
        key={editing?.id ?? "closed"} // 🔑 행 바뀌면 폼 리셋
        categories={categories}
        transaction={editing ?? undefined}
        open={!!editing}
        onOpenChange={(open) => !open && setEditing(null)}
      />
    </>
  );
}

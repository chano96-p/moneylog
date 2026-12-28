import type { Metadata } from "next";
import z from "zod";
import { EmptyState } from "@/components/common/empty-state";
import { MonthNav } from "@/components/common/month-nav";
import { RecurringFailedBanner } from "@/components/recurring/recurring-failed-banner";
import { AddTransactionButton } from "@/components/transactions/add-transaction-button";
import { CategoryFilterChip } from "@/components/transactions/category-filter-chip";
import { ExportMenu } from "@/components/transactions/export-menu";
import { TransactionList } from "@/components/transactions/transaction-list";
import { TransactionSearch } from "@/components/transactions/transaction-search";
import { TransactionSummary } from "@/components/transactions/transaction-summary";
import { TypeTabs } from "@/components/transactions/type-tabs";
import { parseMonthParam, parseTypeParam } from "@/lib/format";
import { getCategories } from "@/lib/queries/categories";
import { ensureRecurringGenerated } from "@/lib/queries/recurring";
import { getTransactionsByMonth } from "@/lib/queries/transactions";

export const metadata: Metadata = { title: "거래 내역" };

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{
    month?: string;
    type?: string;
    q?: string;
    category?: string;
  }>;
}) {
  const params = await searchParams;

  // 검증: 형식이 어긋나면 기본값으로 (URL은 사용자 입력이다)
  const month = parseMonthParam(params.month);
  const type = parseTypeParam(params.type);
  const search = params.q?.trim() || undefined;
  const rawCategoryId = z.string().uuid().safeParse(params.category).success
    ? params.category
    : undefined;

  // 거래 조회 전에 끝나야 하는 두 작업 (서로는 독립이라 병렬)
  // - 이번 달 반복 거래 생성 (없으면 no-op)
  // - 카테고리 소유 여부 확인 — 남의 uuid면 필터 자체를 무시
  //   (칩이 안 보이는데 목록만 비는 혼란 방지)
  const [recurringOk, categories] = await Promise.all([
    ensureRecurringGenerated(),
    getCategories(),
  ]);
  const filterCategory = rawCategoryId
    ? categories.find((c) => c.id === rawCategoryId)
    : undefined;

  const monthTransactions = await getTransactionsByMonth(
    month,
    search,
    filterCategory?.id,
  );

  const truncated = !!search && monthTransactions.length > 100;
  const shown = truncated ? monthTransactions.slice(0, 100) : monthTransactions;

  const filtered = type ? shown.filter((tx) => tx.type === type) : shown;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-foreground">
          거래 내역
        </h1>
        <div className="flex items-center gap-2.5">
          {!search && <MonthNav month={month} />}
          <TransactionSearch initial={search ?? ""} />
          <ExportMenu month={month} />
          <AddTransactionButton categories={categories} />
        </div>
      </div>

      {!recurringOk && <RecurringFailedBanner />}

      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="flex items-center gap-5">
          <TypeTabs />
          {filterCategory && <CategoryFilterChip category={filterCategory} />}
        </div>
        {!search && (
          <div className="ml-auto">
            <TransactionSummary
              transactions={filtered}
              showBalance={!type && !filterCategory}
            />
          </div>
        )}
      </div>

      {truncated && (
        <p className="rounded-lg bg-warning-bg px-3.5 py-2.5 text-[13px] font-medium text-warning">
          검색 결과가 많아 최근 100건까지만 찾았어요. 검색어를 더 구체적으로
          입력해 보세요.
        </p>
      )}

      <div className="rounded-xl border bg-card px-6 py-2">
        {filtered.length === 0 ? (
          <EmptyState
            icon={search ? "search_off" : "receipt_long"}
            title={search ? "검색 결과가 없어요" : "거래 내역이 없어요"}
            description={
              search
                ? "다른 검색어로 찾아보세요."
                : "다른 달을 선택하거나 새 거래를 입력해 보세요."
            }
          />
        ) : (
          <TransactionList transactions={filtered} categories={categories} />
        )}
      </div>
    </div>
  );
}

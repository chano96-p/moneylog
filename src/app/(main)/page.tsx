import { format, parse } from "date-fns";
import { ko } from "date-fns/locale";
import { MonthNav } from "@/components/common/month-nav";
import { CategoryExpenseCard } from "@/components/dashboard/category-expense-card";
import { HeroCard } from "@/components/dashboard/hero-card";
import { MonthlyTrendCard } from "@/components/dashboard/monthly-trend-card";
import { RecentTransactionsCard } from "@/components/dashboard/recent-transactions-card";
import { RecurringFailedBanner } from "@/components/recurring/recurring-failed-banner";
import { AddTransactionButton } from "@/components/transactions/add-transaction-button";
import { budgetUsage } from "@/lib/aggregate";
import { parseMonthParam } from "@/lib/format";
import { getBudgetsByMonth, getMonthlyBudget } from "@/lib/queries/budgets";
import { getCategories } from "@/lib/queries/categories";
import { ensureRecurringGenerated } from "@/lib/queries/recurring";
import {
  getMonthlyTotals,
  getTransactionsByMonth,
} from "@/lib/queries/transactions";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const params = await searchParams;
  const month = parseMonthParam(params.month);

  // 조회 전에 이번 달 반복 거래를 먼저 생성 (없으면 no-op)
  const recurringOk = await ensureRecurringGenerated();

  const [monthTransactions, monthlyTotals, categories, budgets, monthlyBudget] =
    await Promise.all([
      getTransactionsByMonth(month),
      getMonthlyTotals({ count: 12, baseMonth: month }),
      getCategories(),
      getBudgetsByMonth(month),
      getMonthlyBudget(month),
    ]);

  const monthLabel = format(parse(month, "yyyy-MM", new Date()), "M월", {
    locale: ko,
  });

  const usage = budgetUsage(monthTransactions, budgets, monthlyBudget);

  return (
    <div className="space-y-5">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-foreground">
          {monthLabel}
        </h1>
        <div className="flex items-center gap-2.5">
          <MonthNav month={month} />
          <AddTransactionButton categories={categories} />
        </div>
      </div>

      {!recurringOk && <RecurringFailedBanner />}

      <HeroCard
        month={month}
        transactions={monthTransactions}
        monthlyTotals={monthlyTotals}
        budget={usage.budget}
        budgetSpent={usage.spent}
      />

      <div className="grid grid-cols-2 gap-5">
        <CategoryExpenseCard transactions={monthTransactions} />
        <RecentTransactionsCard transactions={monthTransactions} />
      </div>

      <MonthlyTrendCard totals={monthlyTotals} />
    </div>
  );
}

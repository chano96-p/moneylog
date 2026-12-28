import { CategoryMenu } from "@/components/categories/category-menu";
import { Icon } from "@/components/common/icon";
import { categoryColor } from "@/lib/constants";
import { formatAmount } from "@/lib/format";
import type { Category } from "@/lib/types";

type CategoryCardProps = {
  category: Category;
  monthTotal: number;
  budget: number | null;
  month: string;
  transactionCount: number;
};

export function CategoryCard({
  category,
  monthTotal,
  budget,
  month,
  transactionCount,
}: CategoryCardProps) {
  const isExpense = category.type === "expense";
  const ratio = budget && budget > 0 ? monthTotal / budget : null;
  const over = ratio !== null && ratio > 1;

  return (
    <div className="flex flex-col rounded-xl border bg-card p-5">
      {/* 아이콘 + 메뉴 */}
      <div className="flex items-start justify-between">
        <Icon
          name={category.icon}
          size={24}
          color={categoryColor(category.color)}
        />

        <CategoryMenu
          category={category}
          month={month}
          budget={budget}
          transactionCount={transactionCount}
        />
      </div>

      <p className="pt-3 text-[15px] font-semibold text-foreground">
        {category.name}
      </p>

      {isExpense ? (
        <>
          <p className="pb-2 text-[13px] text-muted-foreground tabular-nums">
            {budget === null ? (
              <>
                {formatAmount(monthTotal)}원{" "}
                <span className="font-normal text-muted-foreground">
                  · 예산 미설정
                </span>
              </>
            ) : (
              <>
                <span className={over ? "text-expense" : undefined}>
                  {formatAmount(monthTotal)}
                </span>{" "}
                / {formatAmount(budget)}원
              </>
            )}
          </p>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
            {ratio !== null && (
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.min(ratio, 1) * 100}%`,
                  backgroundColor: over
                    ? "var(--expense)"
                    : categoryColor(category.color),
                }}
              />
            )}
          </div>
        </>
      ) : category.type === "saving" ? (
        <p className="pb-2 text-[13px] font-medium text-muted-foreground tabular-nums">
          이번 달 {formatAmount(monthTotal)}원 저축
        </p>
      ) : (
        <p className="pb-2 text-[13px] font-medium text-income tabular-nums">
          이번 달 +{formatAmount(monthTotal)}원
        </p>
      )}
    </div>
  );
}

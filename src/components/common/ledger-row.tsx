import { AMOUNT_COLOR, categoryColor } from "@/lib/constants";
import { formatAmount } from "@/lib/format";
import type { Category, TransactionType } from "@/lib/types";

type LedgerRowProps = {
  dateLabel: string;
  /** 바로 윗행과 날짜가 같을 때 — 화면에서만 숨기고 스크린 리더에는 남긴다 */
  hideDate?: boolean;
  title: string;
  tags: string[];
  category: Pick<Category, "name" | "color"> | null;
  type: TransactionType;
  amount: number;
  dimmed?: boolean;
  onSelect?: () => void;
};

/** 날짜 · 내용 · 카테고리 · 금액 한 줄 — 거래와 반복 거래 목록이 공유 */
export function LedgerRow({
  dateLabel,
  hideDate = false,
  title,
  tags,
  category,
  type,
  amount,
  dimmed = false,
  onSelect,
}: LedgerRowProps) {
  const content = (
    <>
      <span className="w-16 shrink-0 text-muted-foreground tabular-nums">
        <span className={hideDate ? "sr-only" : undefined}>{dateLabel}</span>
      </span>

      <span className="flex min-w-0 flex-1 items-center gap-1.5">
        <span className="truncate text-foreground">{title}</span>
        {tags.map((tag) => (
          <span
            key={tag}
            className="shrink-0 rounded-sm border px-1.5 text-[12px] leading-5 text-muted-foreground"
          >
            {tag}
          </span>
        ))}
      </span>

      <span
        title={category?.name}
        className="flex w-20 shrink-0 items-center gap-2 text-muted-foreground @2xl:w-40"
      >
        <span
          className="size-2 shrink-0 rounded-full"
          style={{ backgroundColor: categoryColor(category?.color) }}
        />
        <span className="truncate">{category?.name ?? "미분류"}</span>
      </span>

      <span
        className={`w-25 shrink-0 text-right font-medium tabular-nums ${AMOUNT_COLOR[type]}`}
      >
        {type === "income" ? "+" : "-"}
        {formatAmount(amount)}
      </span>
    </>
  );

  const inner = `flex h-12 items-center gap-3 text-left text-[14px] ${
    dimmed ? "opacity-50" : ""
  }`;

  return (
    <li className="@container border-b border-line-soft last:border-b-0">
      {onSelect ? (
        <button
          type="button"
          onClick={onSelect}
          className={`${inner} -mx-3 w-[calc(100%+1.5rem)] cursor-pointer rounded-md px-3 transition hover:bg-gray-50`}
        >
          {content}
        </button>
      ) : (
        <div className={`${inner} w-full`}>{content}</div>
      )}
    </li>
  );
}

"use client";

import { Icon } from "@/components/common/icon";
import { useSearchParamUpdater } from "@/hooks/use-search-param-updater";
import { categoryColor } from "@/lib/constants";
import type { Category } from "@/lib/types";

export function CategoryFilterChip({ category }: { category: Category }) {
  const setParam = useSearchParamUpdater();

  return (
    <button
      type="button"
      onClick={() => setParam("category", null)}
      aria-label={`${category.name} 필터 해제`}
      className="flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-primary bg-secondary px-2.5 text-[13px] font-medium text-foreground transition hover:opacity-80"
    >
      <Icon
        name={category.icon}
        size={15}
        color={categoryColor(category.color)}
      />
      {category.name}
      <Icon name="close" size={15} color="currentColor" />
    </button>
  );
}

"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/common/icon";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { createCategory, updateCategory } from "@/lib/actions/categories";
import {
  CATEGORY_COLORS,
  CATEGORY_ICONS,
  categoryColor,
  MAX_TRANSACTION_AMOUNT,
} from "@/lib/constants";
import { formatAmount } from "@/lib/format";
import { categoryInputSchema, categoryUpdateSchema } from "@/lib/schemas";
import type { Category, TransactionType } from "@/lib/types";

const FIELD =
  "w-full rounded-md bg-background px-3.5 py-3 text-[14px] text-foreground outline-none placeholder:font-normal placeholder:text-gray-500 focus-visible:ring-2 focus-visible:ring-ring";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: TransactionType; // 추가 시 현재 탭의 타입
  month: string; // 예산 적용 월
  category?: Category; // 있으면 수정
  currentBudget?: number | null;
};

export function CategoryFormModal({
  open,
  onOpenChange,
  type,
  month,
  category,
  currentBudget,
}: Props) {
  const isEdit = !!category;
  const [pending, setPending] = useState(false);

  const [name, setName] = useState(category?.name ?? "");
  const [icon, setIcon] = useState(category?.icon ?? CATEGORY_ICONS[0]);
  const [color, setColor] = useState<string>(
    category?.color ?? CATEGORY_COLORS[0],
  );
  const [budget, setBudget] = useState(
    currentBudget ? String(currentBudget) : "",
  );

  const effectiveType = category?.type ?? type;

  async function handleSubmit() {
    const base = {
      name,
      icon,
      color,
      month,
      budget: effectiveType === "expense" && budget ? Number(budget) : null,
    };

    setPending(true);
    try {
      if (isEdit) {
        const parsed = categoryUpdateSchema.safeParse({
          ...base,
          id: category.id,
        });
        if (!parsed.success) {
          toast.error(parsed.error.issues[0].message);
          return;
        }
        await updateCategory(parsed.data);
        toast.success("카테고리를 수정했어요.");
      } else {
        const parsed = categoryInputSchema.safeParse({ ...base, type });
        if (!parsed.success) {
          toast.error(parsed.error.issues[0].message);
          return;
        }
        await createCategory(parsed.data);
        toast.success("카테고리를 추가했어요.");
      }
      onOpenChange(false);
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : "잠시 후 다시 시도해 주세요.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="w-120 max-w-[calc(100%-2rem)] gap-5.5 rounded-2xl border-0 p-7 shadow-modal"
      >
        <div className="flex items-center justify-between">
          <DialogTitle className="text-[18px] font-semibold text-foreground">
            {isEdit ? "카테고리 수정" : "카테고리 추가"}
          </DialogTitle>
          <button
            type="button"
            aria-label="닫기"
            onClick={() => onOpenChange(false)}
            className="flex size-8.5 cursor-pointer items-center justify-center rounded-md bg-secondary"
          >
            <Icon name="close" size={20} color="var(--gray-500)" />
          </button>
        </div>

        {/* 미리보기 */}
        <div className="flex flex-col items-center gap-2">
          <Icon name={icon} size={36} color={categoryColor(color)} />
          <p className="text-[12px] text-muted-foreground">미리보기</p>
        </div>

        <div className="flex flex-col gap-3">
          {/* 이름 */}
          <div className="flex flex-col gap-2">
            <label
              htmlFor="cat-name"
              className="text-[13px] font-medium text-gray-700"
            >
              이름
            </label>
            <input
              id="cat-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="식비"
              maxLength={20}
              className={FIELD}
            />
          </div>

          {/* 아이콘 */}
          <div className="flex flex-col gap-2">
            <p className="text-[13px] font-medium text-gray-700">아이콘</p>
            <div className="grid grid-cols-8 gap-2">
              {CATEGORY_ICONS.map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-label={name}
                  aria-pressed={icon === name}
                  onClick={() => setIcon(name)}
                  className={`flex aspect-square cursor-pointer items-center justify-center rounded-md transition ${
                    icon === name
                      ? "border border-primary bg-secondary"
                      : "bg-background hover:bg-secondary"
                  }`}
                >
                  <Icon
                    name={name}
                    size={20}
                    color={
                      icon === name ? categoryColor(color) : "var(--gray-500)"
                    }
                  />
                </button>
              ))}
            </div>
          </div>

          {/* 색상 */}
          <div className="flex flex-col gap-2">
            <p className="text-[13px] font-medium text-gray-700">색상</p>
            <div className="flex gap-3">
              {CATEGORY_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`색상 ${c}`}
                  aria-pressed={color === c}
                  onClick={() => setColor(c)}
                  className="size-7.5 cursor-pointer rounded-full transition"
                  style={{
                    backgroundColor: categoryColor(c),
                    boxShadow:
                      color === c
                        ? `0 0 0 2px white, 0 0 0 4px ${categoryColor(c)}`
                        : undefined,
                  }}
                />
              ))}
            </div>
          </div>

          {/* 월 예산 */}
          {effectiveType === "expense" && (
            <div className="flex flex-col gap-2">
              <label
                htmlFor="cat-budget"
                className="text-[13px] font-medium text-gray-700"
              >
                월 예산 (선택)
              </label>
              <input
                id="cat-budget"
                inputMode="numeric"
                value={budget ? formatAmount(Number(budget)) : ""}
                onChange={(e) =>
                  setBudget(
                    e.target.value
                      .replace(/[^\d]/g, "")
                      .slice(0, String(MAX_TRANSACTION_AMOUNT).length),
                  )
                }
                placeholder="600,000원"
                className={`${FIELD} tabular-nums`}
              />
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={pending}
          className="w-full cursor-pointer h-11 rounded-md bg-primary text-[15px] font-medium transition hover:bg-brand-hover active:bg-brand-active text-primary-foreground disabled:opacity-60"
        >
          {pending ? "저장 중..." : isEdit ? "저장하기" : "추가하기"}
        </button>
      </DialogContent>
    </Dialog>
  );
}

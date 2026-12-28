"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  createTransaction,
  deleteTransaction,
  updateTransaction,
} from "@/lib/actions/transactions";
import {
  categoryColor,
  MAX_TRANSACTION_AMOUNT,
  TRANSACTION_TYPE_LABEL,
  TRANSACTION_TYPES,
} from "@/lib/constants";
import { formatAmount, todayKST } from "@/lib/format";
import {
  type TransactionInput,
  type TransactionUpdateInput,
  transactionInputSchema,
  transactionUpdateSchema,
} from "@/lib/schemas";
import type {
  Category,
  TransactionType,
  TransactionWithCategory,
} from "@/lib/types";
import { DateField } from "../common/date-field";
import { Icon } from "../common/icon";
import { CategoryPickerModal } from "./category-picker-modal";

const VISIBLE_CHIPS = 3;

type TransactionFormModalProps = {
  categories: Category[];
  transaction?: TransactionWithCategory; // 있으면 수정 모드
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function TransactionFormModal({
  categories,
  transaction,
  open,
  onOpenChange,
}: TransactionFormModalProps) {
  // 복제: 수정 모달의 값을 유지한 채 생성 모드로 전환
  const [duplicating, setDuplicating] = useState(false);
  const isEdit = !!transaction && !duplicating;

  const [pending, setPending] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const [type, setType] = useState<TransactionType>(
    transaction?.type ?? "expense",
  );
  const [categoryId, setCategoryId] = useState(transaction?.category_id ?? "");
  const [amount, setAmount] = useState(
    transaction ? String(transaction.amount) : "",
  );
  const [date, setDate] = useState(transaction?.date ?? todayKST());
  const [memo, setMemo] = useState(transaction?.memo ?? "");
  const [pickerOpen, setPickerOpen] = useState(false);

  const visibleCategories = categories.filter((c) => c.type === type);

  const selected = visibleCategories.find((c) => c.id === categoryId);
  const chips = (() => {
    const head = visibleCategories.slice(0, VISIBLE_CHIPS);
    if (selected && !head.some((c) => c.id === selected.id)) {
      return [selected, ...head.slice(0, VISIBLE_CHIPS - 1)];
    }
    return head;
  })();
  const hasMore = visibleCategories.length > chips.length;

  async function handleSubmit() {
    const base = {
      type,
      category_id: categoryId || null,
      amount: Number(amount),
      date,
      memo: memo.trim() || null,
    };

    const parsed = isEdit
      ? transactionUpdateSchema.safeParse({ ...base, id: transaction.id })
      : transactionInputSchema.safeParse(base);

    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }

    setPending(true);
    try {
      if (isEdit) {
        await updateTransaction(parsed.data as TransactionUpdateInput);
        toast.success("거래를 수정했어요.");
      } else {
        await createTransaction(parsed.data as TransactionInput);
        toast.success(
          duplicating ? "거래를 복제했어요." : "거래를 추가했어요.",
        );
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

  async function handleDelete() {
    if (!transaction) return;
    if (!confirmingDelete) {
      setConfirmingDelete(true);
      return;
    }
    setPending(true);
    try {
      await deleteTransaction(transaction.id);
      toast.success("거래를 삭제했어요.");
      onOpenChange(false);
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : "잠시 후 다시 시도해 주세요.",
      );
    } finally {
      setPending(false);
    }
  }

  function disarmDelete() {
    if (confirmingDelete) setConfirmingDelete(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onClick={disarmDelete}
        showCloseButton={false}
        className="w-120 max-w-[calc(100%-2rem)] gap-5.5 rounded-2xl border-0 p-7 shadow-modal"
      >
        {/* 헤더 */}
        <div className="flex items-center justify-between">
          <DialogTitle className="text-[18px] font-semibold text-foreground">
            {isEdit ? "거래 수정" : duplicating ? "거래 복제" : "거래 추가"}
          </DialogTitle>
          <div className="flex items-center gap-2">
            {isEdit && (
              <button
                type="button"
                onClick={() => {
                  setDuplicating(true);
                  setDate(todayKST());
                  setConfirmingDelete(false);
                }}
                className="flex h-8.5 cursor-pointer items-center gap-1 rounded-md bg-secondary px-3 text-[13px] font-medium text-gray-700"
              >
                <Icon name="content_copy" size={16} color="currentColor" />
                복제
              </button>
            )}
            <button
              type="button"
              aria-label="닫기"
              onClick={() => onOpenChange(false)}
              className="flex size-8.5 cursor-pointer items-center justify-center rounded-md bg-secondary"
            >
              <Icon name="close" size={20} color="var(--gray-500)" />
            </button>
          </div>
        </div>

        {/* 지출/수입/저축 세그먼트 */}
        <div className="flex w-full gap-2 rounded-md bg-gray-100 p-1">
          {TRANSACTION_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setType(t);
                setCategoryId("");
              }}
              className={`flex-1 cursor-pointer rounded-md p-2.5 text-[14px] transition ${
                type === t
                  ? "bg-white font-semibold text-foreground border border-border"
                  : "text-muted-foreground"
              }`}
            >
              {TRANSACTION_TYPE_LABEL[t]}
            </button>
          ))}
        </div>

        {/* 금액 */}
        <div className="flex flex-col gap-2 pt-0.5">
          <p className="text-center text-[13px] text-muted-foreground">금액</p>
          <div className="flex h-11.25 items-center justify-center">
            <span className="text-[36px] font-semibold tracking-[-1.14px] text-gray-300">
              ₩&nbsp;
            </span>
            <input
              aria-label="금액"
              inputMode="numeric"
              placeholder="0"
              value={amount ? formatAmount(Number(amount)) : ""}
              onChange={(e) => {
                setAmount(
                  e.target.value
                    .replace(/[^\d]/g, "")
                    .slice(0, String(MAX_TRANSACTION_AMOUNT).length),
                );
              }}
              size={Math.max(formatAmount(Number(amount)).length, 1)}
              className="bg-transparent text-[36px] font-semibold tracking-[-1.14px] text-foreground tabular-nums caret-primary rounded-md placeholder:text-gray-300"
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-0.5">
          {/* 카테고리 */}
          <div className="flex flex-col gap-2">
            <p className="text-[13px] font-medium text-gray-700">카테고리</p>
            <div className="flex flex-wrap gap-2">
              {chips.map((c) => {
                const isSelected = categoryId === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategoryId(c.id)}
                    aria-pressed={isSelected}
                    className={`flex cursor-pointer items-center gap-1.5 rounded-md border px-3.5 py-2 text-[13px] transition ${
                      isSelected
                        ? "border-primary bg-secondary font-medium text-foreground"
                        : "border-transparent bg-gray-50 text-muted-foreground hover:bg-secondary"
                    }`}
                  >
                    <Icon
                      name={c.icon}
                      size={17}
                      color={
                        isSelected ? categoryColor(c.color) : "var(--gray-500)"
                      }
                    />
                    {c.name}
                  </button>
                );
              })}

              {hasMore && (
                <button
                  type="button"
                  aria-label="카테고리 더 보기"
                  onClick={() => setPickerOpen(true)}
                  className="flex cursor-pointer items-center rounded-md bg-gray-50 px-3.5 py-2.25 text-gray-500 transition hover:bg-secondary"
                >
                  <Icon name="more_horiz" size={17} color="currentColor" />
                </button>
              )}
            </div>

            <CategoryPickerModal
              open={pickerOpen}
              onOpenChange={setPickerOpen}
              categories={visibleCategories}
              selectedId={categoryId}
              onSelect={setCategoryId}
            />
          </div>

          {/* 날짜 */}
          <div className="flex flex-col gap-2">
            <p className="text-[13px] font-medium text-gray-700">날짜</p>
            <DateField value={date} onChange={setDate} />
          </div>

          {/* 메모 */}
          <div className="flex flex-col gap-2">
            <label
              htmlFor="memo"
              className="text-[13px] font-medium text-gray-700"
            >
              메모
            </label>
            <input
              id="memo"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="점심 식사"
              className="w-full rounded-md bg-background px-3.5 py-3 text-[14px] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring placeholder:font-normal placeholder:text-gray-500"
            />
          </div>
        </div>

        {/* 저장 */}
        {isEdit ? (
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleDelete();
              }}
              disabled={pending}
              className={`cursor-pointer h-11 rounded-md text-[15px] font-medium transition disabled:opacity-60 ${
                confirmingDelete
                  ? "bg-expense text-white"
                  : "bg-expense-bg text-expense"
              }`}
            >
              {confirmingDelete ? "정말 삭제" : "삭제"}
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={pending}
              className="col-span-2 cursor-pointer h-11 rounded-md bg-primary text-[15px] font-medium transition hover:bg-brand-hover active:bg-brand-active text-primary-foreground disabled:opacity-60"
            >
              {pending ? "저장 중..." : "저장하기"}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={pending}
            className="w-full cursor-pointer h-11 rounded-md bg-primary text-[15px] font-medium transition hover:bg-brand-hover active:bg-brand-active text-primary-foreground disabled:opacity-60"
          >
            {pending ? "저장 중..." : "저장하기"}
          </button>
        )}
      </DialogContent>
    </Dialog>
  );
}

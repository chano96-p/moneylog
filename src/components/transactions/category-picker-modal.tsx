"use client";

import { Icon } from "@/components/common/icon";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { categoryColor } from "@/lib/constants";
import type { Category } from "@/lib/types";

type CategoryPickerModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: Category[];
  selectedId: string;
  onSelect: (id: string) => void;
};

export function CategoryPickerModal({
  open,
  onOpenChange,
  categories,
  selectedId,
  onSelect,
}: CategoryPickerModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="w-120 max-w-[calc(100%-2rem)] gap-5.5 rounded-2xl border-0 p-7 shadow-modal"
      >
        <div className="flex items-center justify-between">
          <DialogTitle className="text-[18px] font-semibold text-foreground">
            카테고리 선택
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

        <div className="grid max-h-95 grid-cols-4 gap-2.5 overflow-y-auto">
          {categories.map((c) => {
            const selected = selectedId === c.id;
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  onSelect(c.id);
                  onOpenChange(false);
                }}
                className={`flex cursor-pointer flex-col items-center gap-2 rounded-md border p-3 transition ${
                  selected
                    ? "border-primary bg-secondary"
                    : "border-transparent bg-gray-50 hover:bg-secondary"
                }`}
              >
                <Icon
                  name={c.icon}
                  size={22}
                  color={selected ? categoryColor(c.color) : "var(--gray-500)"}
                />
                <span
                  className={`w-full truncate text-center text-[12px] ${
                    selected
                      ? "font-medium text-foreground"
                      : "text-muted-foreground"
                  }`}
                >
                  {c.name}
                </span>
              </button>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}

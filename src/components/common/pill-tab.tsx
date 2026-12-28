"use client";

type PillTabProps = {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
};

export function PillTab({ active, onClick, children }: PillTabProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`h-9 cursor-pointer border-b-2 text-[14px] transition ${
        active
          ? "border-primary font-semibold text-foreground"
          : "border-transparent text-muted-foreground hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

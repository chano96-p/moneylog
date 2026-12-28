export type Stat = {
  label: string;
  value: string;
  className?: string;
};

/** 카드 없이 세로선으로만 나눈 요약 수치 */
export function StatStrip({ items }: { items: Stat[] }) {
  return (
    <dl className="flex">
      {items.map((item) => (
        <div key={item.label} className="border-l px-5 last:pr-0">
          <dt className="text-[13px] text-muted-foreground">{item.label}</dt>
          <dd
            className={`text-[18px] font-semibold tracking-[-0.02em] whitespace-nowrap tabular-nums ${item.className ?? "text-foreground"}`}
          >
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

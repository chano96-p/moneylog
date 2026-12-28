"use client";

import { format, parse } from "date-fns";
import { useState } from "react";
import {
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatAmount, formatTenThousand } from "@/lib/format";
import type { MonthlyTotal } from "@/lib/queries/transactions";

const RANGES = [
  { value: 6, label: "6개월" },
  { value: 12, label: "1년" },
] as const;

export function MonthlyTrendCard({ totals }: { totals: MonthlyTotal[] }) {
  const [range, setRange] = useState<number>(6);

  const data = totals.slice(-range).map((t) => ({
    ...t,
    // 기록 없는 달은 0원이 아니라 빈 값 — 선이 바닥으로 꺼지지 않게 끊는다
    value: t.total > 0 ? t.total : null,
    label: format(parse(t.month, "yyyy-MM", new Date()), "M월"),
  }));

  const recorded = data.filter((d) => d.total > 0);
  const average = recorded.length
    ? Math.round(
        recorded.reduce((sum, d) => sum + d.total, 0) / recorded.length,
      )
    : 0;

  const values = recorded.map((d) => d.total);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = (max - min || max) * 0.2;
  const domain = recorded.length ? [Math.max(0, min - pad), max + pad] : [0, 1];

  const rangeLabel =
    RANGES.find((r) => r.value === range)?.label ?? `${range}개월`;

  return (
    <section className="rounded-xl border bg-card p-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-[15px] font-semibold text-foreground">
            월별 지출
          </h2>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {recorded.length > 0 ? (
              <>
                기록된 {recorded.length}개월 월 평균{" "}
                <span className="font-semibold text-gray-700">
                  {formatAmount(average)}원
                </span>
              </>
            ) : (
              "아직 기록된 지출이 없어요"
            )}
          </p>
        </div>

        <div className="flex gap-1">
          {RANGES.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => setRange(r.value)}
              aria-pressed={range === r.value}
              className={`cursor-pointer rounded-sm px-2.5 py-1 text-[13px] transition ${
                range === r.value
                  ? "bg-secondary font-medium text-foreground"
                  : "text-muted-foreground hover:bg-gray-50"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div
        role="img"
        aria-label={`최근 ${rangeLabel} 월별 지출 추이. 기록된 ${recorded.length}개월 평균 ${formatAmount(average)}원`}
        className="mt-5 h-45 w-full"
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 8, right: 0, bottom: 0, left: 0 }}
          >
            <XAxis
              dataKey="label"
              axisLine={{ stroke: "var(--border)" }}
              tickLine={false}
              tick={{ fontSize: 13, fill: "var(--gray-500)" }}
              dy={8}
              padding={{ left: 52, right: 52 }}
              interval={0}
            />
            {/* 픽셀 여백은 점 위아래의 금액 표기 자리 */}
            <YAxis hide domain={domain} padding={{ top: 20, bottom: 28 }} />

            {recorded.length > 1 && (
              <ReferenceLine
                y={average}
                stroke="var(--gray-300)"
                strokeDasharray="4 4"
              />
            )}

            <Tooltip
              filterNull={false}
              cursor={{ stroke: "var(--gray-200)", strokeWidth: 1 }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const { label, total } = payload[0].payload;
                return (
                  <div className="rounded-lg bg-gray-900 px-2.5 py-1.5 text-[12px] text-white shadow-popover">
                    <span className="font-medium text-gray-300">{label}</span>{" "}
                    <span className="font-semibold tabular-nums">
                      {formatAmount(total)}원
                    </span>
                  </div>
                );
              }}
            />

            <Line
              type="linear"
              dataKey="value"
              stroke="var(--brand)"
              strokeWidth={2}
              dot={({ key, cx, cy, index, value }) => (
                <TrendDot
                  key={key}
                  cx={cx}
                  cy={cy}
                  value={value}
                  below={value < average}
                  emphasized={index === data.length - 1}
                />
              )}
              activeDot={{ r: 5, fill: "var(--brand)", strokeWidth: 0 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

function TrendDot({
  cx,
  cy,
  value,
  below,
  emphasized,
}: {
  cx?: number;
  cy?: number;
  value: number | null;
  below: boolean;
  emphasized: boolean;
}) {
  if (value === null || cx === undefined || cy === undefined) return null;

  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={emphasized ? 5 : 3}
        fill={emphasized ? "var(--brand)" : "var(--card)"}
        stroke="var(--brand)"
        strokeWidth={2}
      />
      <text
        x={cx}
        y={below ? cy + 22 : cy - 12}
        textAnchor="middle"
        className={
          emphasized
            ? "fill-foreground text-[14px] font-semibold tabular-nums"
            : "fill-muted-foreground text-[13px] tabular-nums"
        }
      >
        {emphasized ? formatAmount(value) : formatTenThousand(value)}
      </text>
    </g>
  );
}

import type { Metadata } from "next";
import type { CSSProperties } from "react";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";
import { Toaster } from "sonner";
import { FONT_ICON_NAMES } from "@/lib/constants";

// richColors 기본색은 sonner 자체 팔레트라 토큰을 따르지 않는다 → 변수를 덮어씀
const TOAST_COLORS = {
  "--success-bg": "var(--income-bg)",
  "--success-border": "var(--border)",
  "--success-text": "var(--income)",
  "--error-bg": "var(--expense-bg)",
  "--error-border": "var(--border)",
  "--error-text": "var(--expense)",
  "--warning-bg": "var(--warning-bg)",
  "--warning-border": "var(--border)",
  "--warning-text": "var(--warning)",
  "--info-bg": "var(--card)",
  "--info-border": "var(--border)",
  "--info-text": "var(--foreground)",
} as CSSProperties;

export const metadata: Metadata = {
  title: {
    default: "머니로그",
    template: "%s | 머니로그",
  },
  description: "PC 전용 개인 가계부",
  // 개인 서비스 — 검색 엔진 노출 차단
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href={`https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&icon_names=${FONT_ICON_NAMES}&display=swap`}
        />
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster position="top-center" richColors style={TOAST_COLORS} />
      </body>
    </html>
  );
}

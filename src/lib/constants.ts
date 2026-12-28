import type { TransactionType } from "./types";

export const TRANSACTION_TYPES = ["expense", "income", "saving"] as const;

export const TRANSACTION_TYPE_LABEL: Record<TransactionType, string> = {
  expense: "지출",
  income: "수입",
  saving: "저축",
};

/** 수입만 색을 쓴다. 저축과 지출은 라벨로 구분 */
export const AMOUNT_COLOR: Record<TransactionType, string> = {
  expense: "text-foreground",
  income: "text-income",
  saving: "text-foreground",
};

export const MAX_TRANSACTION_AMOUNT = 999_999_999;

/** 카테고리 색으로 DB에 저장하는 값. 화면에는 categoryColor()로 바꿔 그린다 */
export const CATEGORY_COLORS = [
  "#ff8a3d", // transport
  "#3182f6", // home
  "#a855f7", // shopping
  "#f4a623", // food
  "#f04452", // culture
  "#1bc47d", // health
] as const;

const CATEGORY_DISPLAY_COLORS: Record<string, string> = {
  "#ff8a3d": "var(--cat-transport)",
  "#3182f6": "var(--cat-home)",
  "#a855f7": "var(--cat-shopping)",
  "#f4a623": "var(--cat-food)",
  "#f04452": "var(--cat-culture)",
  "#1bc47d": "var(--cat-health)",
};

/** 저장된 카테고리 색 → 표시색. 팔레트 밖의 값은 그대로, 없으면(미분류) 회색 */
export function categoryColor(stored?: string | null) {
  if (!stored) return "var(--cat-etc)";
  return CATEGORY_DISPLAY_COLORS[stored.toLowerCase()] ?? stored;
}

/** 카테고리 아이콘 (Material Symbols Rounded) */
export const CATEGORY_ICONS = [
  "restaurant",
  "directions_bus",
  "shopping_bag",
  "home",
  "movie",
  "flight",
  "pets",
  "health_and_safety",
  "school",
  "fitness_center",
  "local_cafe",
  "payments",
  "savings",
  "receipt_long",
  "card_giftcard",
  "more_horiz",
] as const;

/**
 * 화면에서 직접 쓰는 아이콘. 폰트를 이 목록과 CATEGORY_ICONS만큼만 내려받으므로
 * 새 아이콘을 쓰려면 여기에 추가해야 한다 (빠지면 아이콘 대신 이름이 글자로 보임).
 */
const UI_ICONS = [
  "add",
  "all_inclusive",
  "bolt",
  "calendar_month",
  "calendar_today",
  "category",
  "chevron_left",
  "chevron_right",
  "close",
  "content_copy",
  "delete",
  "donut_small",
  "download",
  "edit",
  "error",
  "event_repeat",
  "help",
  "home",
  "insights",
  "lock",
  "logout",
  "mail",
  "mark_email_read",
  "monitoring",
  "more_horiz",
  "person",
  "receipt_long",
  "savings",
  "search",
  "search_off",
  "settings",
  "tune",
  "visibility",
  "visibility_off",
];

/** icon_names에 중복이 있으면 Google Fonts가 400을 반환한다 */
export const FONT_ICON_NAMES = [...new Set([...UI_ICONS, ...CATEGORY_ICONS])]
  .sort()
  .join(",");

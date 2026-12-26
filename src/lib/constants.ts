import type { TransactionType } from "./types";

export const TRANSACTION_TYPES = ["expense", "income", "saving"] as const;

export const TRANSACTION_TYPE_LABEL: Record<TransactionType, string> = {
  expense: "지출",
  income: "수입",
  saving: "저축",
};

/** 수입은 그린, 저축은 퍼플, 지출은 기본 텍스트색 */
export const AMOUNT_COLOR: Record<TransactionType, string> = {
  expense: "text-foreground",
  income: "text-income",
  saving: "text-saving",
};

export const MAX_TRANSACTION_AMOUNT = 999_999_999;

/** 카테고리 색 팔레트 (시안 고정 6색 = --cat-* 토큰) */
export const CATEGORY_COLORS = [
  "#ff8a3d", // transport
  "#3182f6", // home
  "#a855f7", // shopping
  "#f4a623", // food
  "#f04452", // culture
  "#1bc47d", // health
] as const;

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
  "trending_down",
  "trending_up",
  "tune",
  "visibility",
  "visibility_off",
];

/** icon_names에 중복이 있으면 Google Fonts가 400을 반환한다 */
export const FONT_ICON_NAMES = [...new Set([...UI_ICONS, ...CATEGORY_ICONS])]
  .sort()
  .join(",");

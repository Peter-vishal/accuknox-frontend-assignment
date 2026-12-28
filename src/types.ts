export type ChartKind = "donut" | "bar" | "stackedBar";

export interface ChartSegment {
  label: string;
  value: number;
  color: string;
}

export interface Widget {
  id: string;
  title: string;
  /** Text widgets (including every user-added widget) use this field as their body. */
  text?: string;
  /** Chart widgets use chart, unit, and data. */
  chart?: ChartKind;
  unit?: string;
  data?: ChartSegment[];
}

export interface Category {
  id: string;
  name: string;
  widgets: Widget[];
}

export interface DashboardData {
  categories: Category[];
}

export type DateRange = "Last 24 hours" | "Last 2 days" | "Last 7 days" | "Last 30 days";

export interface ToastMessage {
  id: string;
  message: string;
}

export interface AddCategoryResult {
  ok: boolean;
  categoryId?: string;
  error?: string;
}

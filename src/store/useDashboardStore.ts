import { create } from "zustand";
import { persist } from "zustand/middleware";
import rawDashboard from "../data/dashboard.json";
import type {
  AddCategoryResult,
  Category,
  ChartKind,
  ChartSegment,
  DashboardData,
  DateRange,
  ToastMessage,
  Widget,
} from "../types";

export const DATE_RANGES: DateRange[] = ["Last 24 hours", "Last 2 days", "Last 7 days", "Last 30 days"];
export const STORAGE_KEY = "cnapp-dashboard-v1";

const CHART_KINDS: ChartKind[] = ["donut", "bar", "stackedBar"];

/** The default dashboard, loaded from JSON so categories and widgets are data-driven. */
export const defaultCategories: Category[] = (rawDashboard as unknown as DashboardData).categories;

function cloneDefaults(): Category[] {
  return JSON.parse(JSON.stringify(defaultCategories)) as Category[];
}

function createId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

let toastSequence = 0;

function makeToast(message: string): ToastMessage {
  toastSequence += 1;
  return { id: `${Date.now()}-${toastSequence}`, message };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function sanitizeSegment(value: unknown): ChartSegment | null {
  if (!isRecord(value)) return null;
  if (typeof value.label !== "string" || typeof value.value !== "number" || !Number.isFinite(value.value) || value.value < 0) {
    return null;
  }
  return {
    label: value.label,
    value: value.value,
    color: typeof value.color === "string" ? value.color : "#4f46e5",
  };
}

function sanitizeWidget(value: unknown): Widget | null {
  if (!isRecord(value) || typeof value.id !== "string" || typeof value.title !== "string") return null;

  const widget: Widget = { id: value.id, title: value.title };
  if (typeof value.text === "string") widget.text = value.text;

  if (typeof value.chart === "string" && (CHART_KINDS as string[]).includes(value.chart) && Array.isArray(value.data)) {
    const data: ChartSegment[] = [];
    for (const rawSegment of value.data) {
      const segment = sanitizeSegment(rawSegment);
      if (!segment) return null;
      data.push(segment);
    }
    widget.chart = value.chart as ChartKind;
    widget.data = data;
    if (typeof value.unit === "string") widget.unit = value.unit;
  }

  return widget;
}

/** Validates data restored from localStorage. Returns null when the saved shape is not usable. */
function sanitizeCategories(value: unknown): Category[] | null {
  if (!Array.isArray(value)) return null;

  const categories: Category[] = [];
  for (const rawCategory of value) {
    if (
      !isRecord(rawCategory) ||
      typeof rawCategory.id !== "string" ||
      typeof rawCategory.name !== "string" ||
      !Array.isArray(rawCategory.widgets)
    ) {
      return null;
    }

    const widgets: Widget[] = [];
    for (const rawWidget of rawCategory.widgets) {
      const widget = sanitizeWidget(rawWidget);
      if (!widget) return null;
      widgets.push(widget);
    }

    categories.push({ id: rawCategory.id, name: rawCategory.name, widgets });
  }

  return categories.length > 0 ? categories : null;
}

interface DashboardState {
  categories: Category[];
  hiddenCategoryIds: string[];
  hiddenWidgetIds: string[];
  range: DateRange;
  toast: ToastMessage | null;

  addWidget: (categoryId: string, title: string, text: string) => boolean;
  removeWidget: (widgetId: string) => void;
  hideWidget: (widgetId: string) => void;
  addCategory: (name: string) => AddCategoryResult;
  toggleCategory: (categoryId: string) => void;
  toggleWidget: (widgetId: string) => void;
  showAll: () => void;
  resetDashboard: () => void;
  setRange: (range: DateRange) => void;
  notify: (message: string) => void;
  dismissToast: (id: string) => void;
}

type PersistedDashboard = Pick<DashboardState, "categories" | "hiddenCategoryIds" | "hiddenWidgetIds" | "range">;

function findWidget(categories: Category[], widgetId: string): { widget: Widget; category: Category } | null {
  for (const category of categories) {
    const widget = category.widgets.find((item) => item.id === widgetId);
    if (widget) return { widget, category };
  }
  return null;
}

export const useDashboardStore = create<DashboardState>()(
  persist(
    (set, get) => ({
      categories: cloneDefaults(),
      hiddenCategoryIds: [],
      hiddenWidgetIds: [],
      range: "Last 2 days",
      toast: null,

      addWidget: (categoryId, title, text) => {
        const cleanTitle = title.trim();
        const cleanText = text.trim();
        const category = get().categories.find((item) => item.id === categoryId);

        if (!category || !cleanTitle || !cleanText) return false;

        const widget: Widget = { id: createId("widget"), title: cleanTitle, text: cleanText };
        const categoryWasHidden = get().hiddenCategoryIds.includes(categoryId);

        set((state) => ({
          categories: state.categories.map((item) =>
            item.id === categoryId ? { ...item, widgets: [...item.widgets, widget] } : item,
          ),
          hiddenCategoryIds: state.hiddenCategoryIds.filter((id) => id !== categoryId),
          toast: makeToast(
            categoryWasHidden
              ? `“${cleanTitle}” added to ${category.name}. The category is now visible.`
              : `“${cleanTitle}” added to ${category.name}`,
          ),
        }));

        return true;
      },

      removeWidget: (widgetId) => {
        const found = findWidget(get().categories, widgetId);
        if (!found) return;

        set((state) => ({
          categories: state.categories.map((category) => ({
            ...category,
            widgets: category.widgets.filter((widget) => widget.id !== widgetId),
          })),
          hiddenWidgetIds: state.hiddenWidgetIds.filter((id) => id !== widgetId),
          toast: makeToast(`“${found.widget.title}” removed from ${found.category.name}`),
        }));
      },

      hideWidget: (widgetId) => {
        const state = get();
        if (state.hiddenWidgetIds.includes(widgetId)) return;

        const found = findWidget(state.categories, widgetId);
        if (!found) return;

        set({
          hiddenWidgetIds: [...state.hiddenWidgetIds, widgetId],
          toast: makeToast(`“${found.widget.title}” hidden from the dashboard`),
        });
      },

      addCategory: (name) => {
        const cleanName = name.trim().replace(/\s+/g, " ");
        if (!cleanName) return { ok: false, error: "Enter a category name." };
        if (cleanName.length > 48) return { ok: false, error: "Use 48 characters or fewer." };

        const duplicate = get().categories.some(
          (category) => category.name.trim().toLowerCase() === cleanName.toLowerCase(),
        );
        if (duplicate) return { ok: false, error: `A category named “${cleanName}” already exists.` };

        const category: Category = { id: createId("category"), name: cleanName, widgets: [] };
        set((state) => ({
          categories: [...state.categories, category],
          toast: makeToast(`Category “${cleanName}” added`),
        }));

        return { ok: true, categoryId: category.id };
      },

      toggleCategory: (categoryId) => {
        const state = get();
        const category = state.categories.find((item) => item.id === categoryId);
        if (!category) return;

        const isHidden = state.hiddenCategoryIds.includes(categoryId);
        set({
          hiddenCategoryIds: isHidden
            ? state.hiddenCategoryIds.filter((id) => id !== categoryId)
            : [...state.hiddenCategoryIds, categoryId],
          toast: makeToast(
            isHidden ? `“${category.name}” is now visible` : `“${category.name}” hidden from the dashboard`,
          ),
        });
      },

      toggleWidget: (widgetId) => {
        const state = get();
        const found = findWidget(state.categories, widgetId);
        if (!found) return;

        const isHidden = state.hiddenWidgetIds.includes(widgetId);
        set({
          hiddenWidgetIds: isHidden
            ? state.hiddenWidgetIds.filter((id) => id !== widgetId)
            : [...state.hiddenWidgetIds, widgetId],
          toast: makeToast(
            isHidden ? `“${found.widget.title}” is now visible` : `“${found.widget.title}” hidden from the dashboard`,
          ),
        });
      },

      showAll: () => {
        const state = get();
        if (state.hiddenCategoryIds.length === 0 && state.hiddenWidgetIds.length === 0) return;

        set({
          hiddenCategoryIds: [],
          hiddenWidgetIds: [],
          toast: makeToast("All categories and widgets are visible"),
        });
      },

      resetDashboard: () => {
        set({
          categories: cloneDefaults(),
          hiddenCategoryIds: [],
          hiddenWidgetIds: [],
          range: "Last 2 days",
          toast: makeToast("Dashboard restored to defaults"),
        });
      },

      setRange: (range) => {
        if (!DATE_RANGES.includes(range) || get().range === range) return;
        set({ range, toast: makeToast(`Time range set to ${range}`) });
      },

      notify: (message) => set({ toast: makeToast(message) }),

      dismissToast: (id) => {
        if (get().toast?.id === id) set({ toast: null });
      },
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      partialize: (state): PersistedDashboard => ({
        categories: state.categories,
        hiddenCategoryIds: state.hiddenCategoryIds,
        hiddenWidgetIds: state.hiddenWidgetIds,
        range: state.range,
      }),
      merge: (persistedState, currentState) => {
        if (!isRecord(persistedState)) return currentState;

        const saved = persistedState as Partial<PersistedDashboard>;
        const categories = sanitizeCategories(saved.categories) ?? currentState.categories;
        const hiddenCategoryIds = Array.isArray(saved.hiddenCategoryIds)
          ? saved.hiddenCategoryIds.filter((id): id is string => typeof id === "string")
          : [];
        const hiddenWidgetIds = Array.isArray(saved.hiddenWidgetIds)
          ? saved.hiddenWidgetIds.filter((id): id is string => typeof id === "string")
          : [];
        const range =
          typeof saved.range === "string" && (DATE_RANGES as string[]).includes(saved.range)
            ? (saved.range as DateRange)
            : currentState.range;

        return { ...currentState, categories, hiddenCategoryIds, hiddenWidgetIds, range };
      },
    },
  ),
);

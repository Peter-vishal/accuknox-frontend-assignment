import { useCallback, useMemo, useState } from "react";
import { EyeOff, SearchX, SlidersHorizontal, X } from "lucide-react";
import { AddWidgetModal } from "./components/AddWidgetModal";
import { DashboardSection } from "./components/DashboardSection";
import { ManageDrawer } from "./components/ManageDrawer";
import { Sidebar } from "./components/Sidebar";
import { Toast } from "./components/Toast";
import { TopBar } from "./components/TopBar";
import { pluralize, widgetMatchesQuery } from "./lib/dashboard";
import { useDashboardStore } from "./store/useDashboardStore";

export default function App() {
  const categories = useDashboardStore((state) => state.categories);
  const hiddenCategoryIds = useDashboardStore((state) => state.hiddenCategoryIds);
  const hiddenWidgetIds = useDashboardStore((state) => state.hiddenWidgetIds);

  const [query, setQuery] = useState("");
  const [addWidgetCategoryId, setAddWidgetCategoryId] = useState<string | null>(null);
  const [addWidgetOpen, setAddWidgetOpen] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);

  const openAddWidget = useCallback((categoryId?: string) => {
    setAddWidgetCategoryId(categoryId ?? null);
    setAddWidgetOpen(true);
  }, []);
  const closeAddWidget = useCallback(() => setAddWidgetOpen(false), []);
  const openManage = useCallback(() => setManageOpen(true), []);
  const closeManage = useCallback(() => setManageOpen(false), []);

  const normalizedQuery = query.trim();
  const isSearching = normalizedQuery.length > 0;

  const hiddenCats = useMemo(() => new Set(hiddenCategoryIds), [hiddenCategoryIds]);
  const hiddenWidgets = useMemo(() => new Set(hiddenWidgetIds), [hiddenWidgetIds]);

  const visibleEntries = useMemo(() => {
    return categories
      .filter((category) => !hiddenCats.has(category.id))
      .map((category) => {
        const visibleWidgets = category.widgets.filter((widget) => !hiddenWidgets.has(widget.id));
        const matchedWidgets = isSearching
          ? visibleWidgets.filter((widget) => widgetMatchesQuery(widget, normalizedQuery, category.name))
          : visibleWidgets;
        return { category, matchedWidgets };
      })
      .filter((entry) => !isSearching || entry.matchedWidgets.length > 0);
  }, [categories, hiddenCats, hiddenWidgets, isSearching, normalizedQuery]);

  const matchedCount = visibleEntries.reduce((total, entry) => total + entry.matchedWidgets.length, 0);
  const noResults = isSearching && matchedCount === 0;
  const nothingVisible = !isSearching && visibleEntries.length === 0;

  return (
    <>
      <TopBar query={query} onQueryChange={setQuery} onAddWidget={() => openAddWidget()} />

      <Sidebar onOpenManage={openManage} />

      <main className="main" id="top">
        <div className="main-inner">
          <div className="page-head">
            <div>
              <h1 className="page-title">CNAPP Dashboard</h1>
              <p className="page-subtitle">
                Track your cloud posture, workloads, and images. Changes save automatically on this device.
              </p>
            </div>
            <button type="button" className="btn btn-secondary manage-button" onClick={openManage}>
              <SlidersHorizontal size={16} aria-hidden="true" />
              Manage categories
            </button>
          </div>

          {isSearching && matchedCount > 0 && (
            <div className="search-summary" role="status" aria-live="polite">
              <span>
                Showing <strong>{matchedCount}</strong> {pluralize(matchedCount, "widget")} for{" "}
                <strong>“{normalizedQuery}”</strong>
              </span>
              <button type="button" className="text-btn" onClick={() => setQuery("")}>
                Clear search
              </button>
            </div>
          )}

          {noResults && (
            <div className="empty-state" role="status">
              <span className="empty-state-icon" aria-hidden="true">
                <SearchX size={24} />
              </span>
              <h2>No widgets found</h2>
              <p>
                Nothing visible matches “{normalizedQuery}”. Try another word, or clear the search to see every
                visible widget.
              </p>
              <button type="button" className="btn btn-primary" onClick={() => setQuery("")}>
                <X size={16} aria-hidden="true" />
                Clear search
              </button>
            </div>
          )}

          {nothingVisible && (
            <div className="empty-state">
              <span className="empty-state-icon" aria-hidden="true">
                <EyeOff size={24} />
              </span>
              <h2>Your dashboard is empty</h2>
              <p>
                {categories.length === 0
                  ? "Add a category to start building your dashboard."
                  : "Every category is hidden. Open Manage categories to show a section or an individual widget."}
              </p>
              <button type="button" className="btn btn-primary" onClick={openManage}>
                <SlidersHorizontal size={16} aria-hidden="true" />
                Manage categories
              </button>
            </div>
          )}

          {!noResults &&
            visibleEntries.map((entry) => (
              <DashboardSection
                key={entry.category.id}
                category={entry.category}
                visibleWidgets={entry.matchedWidgets}
                isSearching={isSearching}
                onAddWidget={openAddWidget}
                onOpenManage={openManage}
              />
            ))}
        </div>
      </main>

      <Toast />

      {addWidgetOpen && (
        <AddWidgetModal
          categories={categories}
          initialCategoryId={addWidgetCategoryId ?? undefined}
          onClose={closeAddWidget}
        />
      )}

      {manageOpen && <ManageDrawer onClose={closeManage} />}
    </>
  );
}

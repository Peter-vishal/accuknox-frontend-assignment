import { useId, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, ChevronRight, FolderPlus, RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { useFocusTrap } from "../hooks/useFocusTrap";
import { defaultCategories, useDashboardStore } from "../store/useDashboardStore";

export function ManageDrawer({ onClose }: { onClose: () => void }) {
  const categories = useDashboardStore((state) => state.categories);
  const hiddenCategoryIds = useDashboardStore((state) => state.hiddenCategoryIds);
  const hiddenWidgetIds = useDashboardStore((state) => state.hiddenWidgetIds);
  const addCategory = useDashboardStore((state) => state.addCategory);
  const toggleCategory = useDashboardStore((state) => state.toggleCategory);
  const toggleWidget = useDashboardStore((state) => state.toggleWidget);
  const showAll = useDashboardStore((state) => state.showAll);
  const resetDashboard = useDashboardStore((state) => state.resetDashboard);

  const headingId = useId();
  const hintId = useId();
  const titleId = useId();
  const visibilityHeadingId = useId();

  const drawerRef = useFocusTrap<HTMLElement>(onClose);

  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(categories.map((category) => [category.id, true])),
  );
  const [resetArmed, setResetArmed] = useState(false);

  const hiddenCats = new Set(hiddenCategoryIds);
  const hiddenWidgets = new Set(hiddenWidgetIds);

  const totalWidgets = categories.reduce((total, category) => total + category.widgets.length, 0);
  const shownWidgets = categories.reduce((total, category) => {
    if (hiddenCats.has(category.id)) return total;
    return total + category.widgets.filter((widget) => !hiddenWidgets.has(widget.id)).length;
  }, 0);
  const shownCategories = categories.filter((category) => !hiddenCats.has(category.id)).length;
  const hasHidden = hiddenCats.size > 0 || hiddenWidgets.size > 0;
  const isModified = hasHidden || JSON.stringify(categories) !== JSON.stringify(defaultCategories);

  const handleAddCategory = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = addCategory(name);

    if (!result.ok) {
      setError(result.error ?? "Could not add the category.");
      return;
    }

    const newId = result.categoryId;
    setName("");
    setError(null);

    if (newId) {
      setExpanded((previous) => ({ ...previous, [newId]: true }));
      window.requestAnimationFrame(() => {
        document.getElementById(`manage-category-${newId}`)?.scrollIntoView({ block: "nearest" });
      });
    }
  };

  const handleReset = () => {
    resetDashboard();
    setResetArmed(false);
    setError(null);
    setName("");
    setExpanded(Object.fromEntries(defaultCategories.map((category) => [category.id, true])));
  };

  return createPortal(
    <div
      className="overlay overlay--right"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        ref={drawerRef}
        tabIndex={-1}
      >
        <div className="drawer-head">
          <span className="modal-icon drawer-icon" aria-hidden="true">
            <SlidersHorizontal size={20} />
          </span>
          <div>
            <h2 className="modal-title" id={headingId}>
              Categories &amp; widgets
            </h2>
            <p className="modal-desc">Choose what appears on your dashboard.</p>
          </div>
          <button type="button" className="icon-btn modal-close" onClick={onClose} aria-label="Close category settings">
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          <section className="drawer-section" aria-labelledby={titleId}>
            <div className="drawer-section-head">
              <h3 className="drawer-section-title" id={titleId}>
                Add category
              </h3>
            </div>
            <form className="add-category-form" onSubmit={handleAddCategory} noValidate>
              <div className={`field${error ? " has-error" : ""}`}>
                <label className="sr-only" htmlFor="new-category-name">
                  Category name
                </label>
                <input
                  id="new-category-name"
                  name="categoryName"
                  className="field-input"
                  type="text"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="e.g. Identity & Access"
                  maxLength={48}
                  autoComplete="off"
                  data-autofocus
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "new-category-error" : hintId}
                />
                {error && (
                  <p className="field-error" id="new-category-error" role="alert">
                    {error}
                  </p>
                )}
              </div>
              <button type="submit" className="btn btn-primary" disabled={!name.trim()}>
                <FolderPlus size={16} aria-hidden="true" />
                Add
              </button>
            </form>
            <p className="drawer-hint" id={hintId}>
              New categories start empty. Use an Add Widget tile to fill them.
            </p>
          </section>

          <section className="drawer-section" aria-labelledby={visibilityHeadingId}>
            <div className="drawer-section-head">
              <h3 className="drawer-section-title" id={visibilityHeadingId}>
                Show on dashboard
              </h3>
              <button type="button" className="text-btn" onClick={showAll} disabled={!hasHidden}>
                Show all
              </button>
            </div>
            <p className="drawer-summary">
              {shownCategories} of {categories.length} categories · {shownWidgets} of {totalWidgets} widgets visible
            </p>

            <div className="tree">
              {categories.map((category) => {
                const categoryHidden = hiddenCats.has(category.id);
                const isExpanded = expanded[category.id] ?? true;
                const visibleInCategory = categoryHidden
                  ? 0
                  : category.widgets.filter((widget) => !hiddenWidgets.has(widget.id)).length;
                const childrenId = `manage-widgets-${category.id}`;

                return (
                  <div
                    className={`tree-cat${categoryHidden ? " is-hidden" : ""}`}
                    key={category.id}
                    id={`manage-category-${category.id}`}
                  >
                    <div className="tree-cat-row">
                      <label className="tree-check-label">
                        <input
                          type="checkbox"
                          className="checkbox"
                          checked={!categoryHidden}
                          onChange={() => toggleCategory(category.id)}
                          aria-label={`Show category ${category.name}`}
                        />
                        <span className="tree-cat-name">{category.name}</span>
                      </label>
                      <span
                        className="tree-cat-count"
                        title={`${visibleInCategory} of ${category.widgets.length} widgets visible`}
                      >
                        {visibleInCategory}/{category.widgets.length}
                      </span>
                      <button
                        type="button"
                        className="tree-expand"
                        onClick={() => setExpanded((previous) => ({ ...previous, [category.id]: !isExpanded }))}
                        aria-expanded={isExpanded}
                        aria-controls={childrenId}
                        aria-label={`${isExpanded ? "Collapse" : "Expand"} widgets in ${category.name}`}
                      >
                        {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="tree-children" id={childrenId}>
                        {category.widgets.length === 0 ? (
                          <p className="tree-empty">No widgets in this category yet.</p>
                        ) : (
                          category.widgets.map((widget) => (
                            <label className="tree-widget-label" key={widget.id}>
                              <input
                                type="checkbox"
                                className="checkbox"
                                checked={!hiddenWidgets.has(widget.id)}
                                onChange={() => toggleWidget(widget.id)}
                                aria-label={`Show widget ${widget.title}`}
                              />
                              <span className="tree-widget-title">{widget.title}</span>
                            </label>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <div className="drawer-foot">
          {resetArmed ? (
            <div className="reset-confirm">
              <p>
                Restore the original categories and widgets? Added widgets and visibility changes will be removed.
              </p>
              <div className="reset-confirm-actions">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setResetArmed(false)}>
                  Cancel
                </button>
                <button type="button" className="btn btn-danger btn-sm" onClick={handleReset}>
                  <RotateCcw size={14} aria-hidden="true" />
                  Restore defaults
                </button>
              </div>
            </div>
          ) : (
            <div className="drawer-foot-row">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setResetArmed(true)}
                disabled={!isModified}
              >
                <RotateCcw size={15} aria-hidden="true" />
                Restore defaults
              </button>
              <button type="button" className="btn btn-primary" onClick={onClose}>
                Done
              </button>
            </div>
          )}
        </div>
      </aside>
    </div>,
    document.body,
  );
}

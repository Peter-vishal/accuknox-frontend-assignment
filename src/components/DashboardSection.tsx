import { EyeOff, Plus } from "lucide-react";
import { pluralize } from "../lib/dashboard";
import type { Category, Widget } from "../types";
import { WidgetCard } from "./WidgetCard";

interface DashboardSectionProps {
  category: Category;
  visibleWidgets: Widget[];
  isSearching: boolean;
  onAddWidget: (categoryId: string) => void;
  onOpenManage: () => void;
}

export function DashboardSection({
  category,
  visibleWidgets,
  isSearching,
  onAddWidget,
  onOpenManage,
}: DashboardSectionProps) {
  const total = category.widgets.length;
  const shown = visibleWidgets.length;
  const allHidden = !isSearching && shown === 0 && total > 0;

  let countLabel: string;
  if (isSearching) {
    countLabel = `${shown} ${pluralize(shown, "match", "matches")}`;
  } else if (shown < total) {
    countLabel = `${shown} of ${total} shown`;
  } else {
    countLabel = `${total} ${pluralize(total, "widget")}`;
  }

  return (
    <section
      className="category"
      id={`category-${category.id}`}
      aria-labelledby={`category-heading-${category.id}`}
    >
      <div className="category-head">
        <span className="category-marker" aria-hidden="true" />
        <h2 className="category-title" id={`category-heading-${category.id}`}>
          {category.name}
        </h2>
        <span className="category-count">{countLabel}</span>
      </div>

      <div className="widget-grid">
        {visibleWidgets.map((widget) => (
          <WidgetCard key={widget.id} widget={widget} />
        ))}

        {allHidden && (
          <div className="empty-slot-note">
            <span className="empty-slot-icon" aria-hidden="true">
              <EyeOff size={18} />
            </span>
            <p className="empty-slot-title">All widgets are hidden</p>
            <p className="empty-slot-text">Show them again from Manage categories.</p>
            <button type="button" className="text-btn" onClick={onOpenManage}>
              Show widgets
            </button>
          </div>
        )}

        {!isSearching && (
          <button
            type="button"
            className="add-tile"
            onClick={() => onAddWidget(category.id)}
            aria-label={`Add a widget to ${category.name}`}
          >
            <span className="add-tile-icon" aria-hidden="true">
              <Plus size={18} strokeWidth={2.4} />
            </span>
            <span>Add Widget</span>
          </button>
        )}
      </div>
    </section>
  );
}

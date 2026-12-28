import { useEffect, useId, useRef, useState } from "react";
import { EyeOff, MoreHorizontal, Trash2, X } from "lucide-react";
import { useDashboardStore } from "../store/useDashboardStore";
import type { Widget } from "../types";
import { WidgetChart } from "./WidgetChart";

export function WidgetCard({ widget }: { widget: Widget }) {
  const removeWidget = useDashboardStore((state) => state.removeWidget);
  const hideWidget = useDashboardStore((state) => state.hideWidget);

  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const actionsRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (actionsRef.current?.contains(target)) return;
      setMenuOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      triggerRef.current?.focus();
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <article className="widget-card" aria-labelledby={`widget-title-${widget.id}`}>
      <div className="widget-head">
        <h3 className="widget-title" id={`widget-title-${widget.id}`}>
          {widget.title}
        </h3>

        <div className="widget-actions" ref={actionsRef}>
          <button
            ref={triggerRef}
            type="button"
            className="widget-action"
            aria-label={`Options for ${widget.title}`}
            aria-expanded={menuOpen}
            aria-controls={menuOpen ? menuId : undefined}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <MoreHorizontal size={17} />
          </button>
          <button
            type="button"
            className="widget-action remove"
            aria-label={`Remove ${widget.title}`}
            title="Remove widget"
            onClick={() => removeWidget(widget.id)}
          >
            <X size={17} />
          </button>

          {menuOpen && (
            <div className="widget-menu" id={menuId} role="group" aria-label={`${widget.title} actions`}>
              <button
                type="button"
                className="widget-menu-item"
                onClick={() => {
                  closeMenu();
                  hideWidget(widget.id);
                }}
              >
                <EyeOff size={15} aria-hidden="true" />
                Hide widget
              </button>
              <button
                type="button"
                className="widget-menu-item is-danger"
                onClick={() => {
                  closeMenu();
                  removeWidget(widget.id);
                }}
              >
                <Trash2 size={15} aria-hidden="true" />
                Remove widget
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="widget-body">
        <WidgetChart widget={widget} />
      </div>
    </article>
  );
}

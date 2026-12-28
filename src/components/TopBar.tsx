import { useRef } from "react";
import { Bell, CalendarDays, ChevronDown, Plus, Search, X } from "lucide-react";
import { DATE_RANGES, useDashboardStore } from "../store/useDashboardStore";
import type { DateRange } from "../types";

interface TopBarProps {
  query: string;
  onQueryChange: (value: string) => void;
  onAddWidget: () => void;
}

export function TopBar({ query, onQueryChange, onAddWidget }: TopBarProps) {
  const range = useDashboardStore((state) => state.range);
  const setRange = useDashboardStore((state) => state.setRange);
  const notify = useDashboardStore((state) => state.notify);
  const searchRef = useRef<HTMLInputElement>(null);

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand" aria-label="CNAPP Console">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M5.5 15.6l4.1-4.2 3 2.6 5.7-6.3"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="18.3" cy="7.8" r="1.5" fill="#fde68a" />
            </svg>
          </span>
          <span className="brand-name">
            CNAPP <span>Console</span>
          </span>
        </div>

        <form
          className="topbar-search"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
          }}
        >
          <Search className="search-icon" size={17} aria-hidden="true" />
          <input
            ref={searchRef}
            id="dashboard-search"
            className="search-input"
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search anything"
            aria-label="Search widgets"
            autoComplete="off"
            spellCheck={false}
          />
          {query.length > 0 && (
            <button
              type="button"
              className="search-clear"
              aria-label="Clear search"
              onClick={() => {
                onQueryChange("");
                searchRef.current?.focus();
              }}
            >
              <X size={15} />
            </button>
          )}
        </form>

        <div className="topbar-actions">
          <button type="button" className="btn btn-primary add-widget-button" onClick={onAddWidget}>
            <Plus size={16} strokeWidth={2.5} aria-hidden="true" />
            Add Widget
          </button>

          <div className="range-filter">
            <CalendarDays className="range-filter-icon" size={15} aria-hidden="true" />
            <label className="sr-only" htmlFor="time-range">
              Time range
            </label>
            <select
              id="time-range"
              className="range-select"
              value={range}
              onChange={(event) => setRange(event.target.value as DateRange)}
            >
              {DATE_RANGES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <ChevronDown className="range-filter-chevron" size={15} aria-hidden="true" />
          </div>

          <button
            type="button"
            className="icon-btn bell-btn"
            aria-label="Notifications"
            title="Notifications"
            onClick={() => notify("You’re all caught up. No new notifications.")}
          >
            <Bell size={17} aria-hidden="true" />
            <span className="bell-dot" aria-hidden="true" />
          </button>

          <div className="profile">
            <span className="avatar" aria-hidden="true">
              PV
            </span>
            <span className="profile-copy">
              <span className="profile-name">Peter Vishal</span>
              <span className="profile-role">Security Analyst</span>
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

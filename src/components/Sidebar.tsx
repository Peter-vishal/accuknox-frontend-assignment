import { Fragment, useState } from "react";
import { Boxes, LayoutDashboard, ScanSearch, Settings2, ShieldCheck } from "lucide-react";
import { useDashboardStore } from "../store/useDashboardStore";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, categoryId: null },
  { id: "cspm", label: "CSPM Executive Dashboard", icon: ShieldCheck, categoryId: "cspm" },
  { id: "cwp", label: "CWP Dashboard", icon: Boxes, categoryId: "cwp" },
  { id: "registry", label: "Registry Scan", icon: ScanSearch, categoryId: "registry" },
];

export function Sidebar({ onOpenManage }: { onOpenManage: () => void }) {
  const categories = useDashboardStore((state) => state.categories);
  const hiddenCategoryIds = useDashboardStore((state) => state.hiddenCategoryIds);
  const notify = useDashboardStore((state) => state.notify);
  const [active, setActive] = useState("overview");

  const handleNavigate = (item: (typeof NAV_ITEMS)[number]) => {
    if (!item.categoryId) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      setActive(item.id);
      return;
    }

    const category = categories.find((entry) => entry.id === item.categoryId);
    if (!category) return;

    if (hiddenCategoryIds.includes(category.id)) {
      notify(`“${category.name}” is hidden. Show it from Manage categories.`);
      return;
    }

    setActive(item.id);
    document.getElementById(`category-${category.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <aside className="sidebar" aria-label="Dashboard shortcuts">
      <nav className="rail" aria-label="Jump to a dashboard section">
        {NAV_ITEMS.map((item, index) => {
          const Icon = item.icon;
          return (
            <Fragment key={item.id}>
              {index === 1 && <span className="rail-divider" aria-hidden="true" />}
              <button
                type="button"
                className={`rail-btn${active === item.id ? " is-active" : ""}`}
                onClick={() => handleNavigate(item)}
                aria-label={item.label}
                aria-current={active === item.id ? "page" : undefined}
                data-tooltip={item.label}
              >
                <Icon size={19} aria-hidden="true" />
              </button>
            </Fragment>
          );
        })}
      </nav>

      <button
        type="button"
        className="rail-btn"
        onClick={onOpenManage}
        aria-label="Manage categories"
        data-tooltip="Manage categories"
      >
        <Settings2 size={19} aria-hidden="true" />
      </button>
    </aside>
  );
}

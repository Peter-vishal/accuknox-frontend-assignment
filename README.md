# CNAPP Dashboard

A responsive job-assignment dashboard for cloud accounts, workloads, and registry images. Categories and widgets come from one JSON file. Users can add categories and widgets, remove widgets, hide categories or single widgets, and search across the dashboard. Every change is saved in the browser with `localStorage`.

Built with React, TypeScript, Vite, and Zustand.

- **Live demo:** https://accuknox-frontend-assignment-roan.vercel.app
- **Repository:** https://github.com/Peter-vishal/accuknox-frontend-assignment

## Features

- **JSON-driven dashboard** — categories and default widgets are defined in [`src/data/dashboard.json`](src/data/dashboard.json). The page renders each category row and its widget cards from that data.
- **Charts and text cards** — bundled widgets use donut, vertical bar, and stacked bar charts built with SVG, CSS, and React. Widgets added by the user render their text in a clean text card.
- **Add a widget** — use **Add Widget** in the top bar or any **+ Add Widget** tile. The form asks for the widget name, the widget text, and the category. Both buttons open the same form, and a tile preselects its own category. Empty fields show inline errors.
- **Remove a widget** — click the **X** on a widget card, or use the **⋯** options menu and choose **Remove widget**.
- **Add and hide categories or widgets** — open **Manage categories** to:
  - add a new category;
  - untick a category to hide its whole section;
  - untick a single widget to hide just that card;
  - use **Show all** to bring everything back;
  - use **Restore defaults** to return to the bundled dashboard.
- **Search** — the **Search anything** box filters the visible widgets as you type. It matches widget titles, widget text, chart labels, chart units, and category names. Hidden widgets stay hidden, and a clear empty state appears when nothing matches.
- **Saved locally** — the Zustand store persists your categories, added widgets, hidden items, and selected time range. A page refresh keeps your changes.
- **Responsive layout** — three columns on wide screens, two on medium screens, and one on phones. The side rail hides on smaller screens, and the add form and category drawer fit mobile viewports.
- **Keyboard-friendly dialogs** — the add form and category drawer trap focus, close on `Escape`, and return focus to the control that opened them.

## Run locally

Prerequisites: Node.js 20 or newer and npm. The app was built and tested with Node.js 24.

```bash
# 1. Install dependencies
npm install

# 2. Start the Vite dev server
npm run dev
```

Open the URL that Vite prints (usually `http://localhost:5173`).

To check the production build:

```bash
npm run build
npm run preview
```

No environment variables, API keys, or external services are needed.

## How it works

### Data

Edit [`src/data/dashboard.json`](src/data/dashboard.json) to change the default categories and widgets. A chart widget looks like this:

```json
{
  "id": "cloud-accounts",
  "title": "Cloud Accounts",
  "chart": "donut",
  "unit": "accounts",
  "data": [
    { "label": "Connected", "value": 3, "color": "#4f46e5" },
    { "label": "Not Connected", "value": 1, "color": "#f2b84b" }
  ]
}
```

Supported chart values are `"donut"`, `"bar"`, and `"stackedBar"`. A text widget has `"text"` instead of `"chart"`, `"unit"`, and `"data"`. Widgets created in the UI are text widgets.

### State and persistence

[`src/store/useDashboardStore.ts`](src/store/useDashboardStore.ts) is a Zustand store. Its actions add and remove widgets, add categories, toggle visibility, reset the dashboard, and update the time range.

The `persist` middleware writes these fields to `localStorage` under the key `cnapp-dashboard-v1`:

- `categories`
- `hiddenCategoryIds`
- `hiddenWidgetIds`
- `range`

On load, saved data is validated before use. If the saved shape is invalid, the store falls back to the JSON defaults. To reset everything manually, clear site data for the page or use **Restore defaults** in the category drawer.

### Time range

The **Last 2 days** selector offers four ranges and remembers your choice. The dashboard uses bundled sample data, so the selector does not recalculate the sample numbers. No network requests are made.

## Project structure

```text
.
├── index.html
├── package.json
├── public/
│   └── favicon.svg
├── src/
│   ├── App.tsx                    # Layout, search filtering, empty states, dialogs
│   ├── main.tsx                   # React entry point and font imports
│   ├── styles.css                 # Design tokens, layout, charts, responsive rules
│   ├── types.ts                   # Shared TypeScript types
│   ├── components/
│   │   ├── AddWidgetModal.tsx     # Add-widget form
│   │   ├── DashboardSection.tsx   # One category row
│   │   ├── ManageDrawer.tsx       # Add category and visibility checkboxes
│   │   ├── Sidebar.tsx            # Desktop shortcut rail
│   │   ├── Toast.tsx              # Action confirmation message
│   │   ├── TopBar.tsx             # Brand, search, Add Widget, time range, profile
│   │   ├── WidgetCard.tsx         # Card frame, options menu, remove button
│   │   └── WidgetChart.tsx        # Donut, bar, stacked bar, and text bodies
│   ├── data/
│   │   └── dashboard.json         # Default categories and widgets
│   ├── hooks/
│   │   └── useFocusTrap.ts        # Dialog focus handling and Escape to close
│   ├── lib/
│   │   └── dashboard.ts           # Search matching and pluralization helpers
│   └── store/
│       └── useDashboardStore.ts   # Zustand store with localStorage persistence
├── tsconfig.json
└── vite.config.ts
```

## Notes and limits

- All numbers are sample data in the bundled JSON. The app has no backend, accounts, external data, or paid services.
- Changes are stored in the current browser only. They do not sync between devices or browsers.
- The top-bar brand is a neutral **CNAPP Console** wordmark with an original mark. No other company's logo or brand name is used in the UI.
- The layout was checked in Chromium at desktop width (1440px) and phone widths (390px and 320px).

## Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local Vite dev server |
| `npm run build` | Type-check with TypeScript and create the production bundle in `dist/` |
| `npm run preview` | Serve the production build locally |

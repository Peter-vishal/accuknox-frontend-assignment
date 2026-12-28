import { MessageSquareText } from "lucide-react";
import type { ChartSegment, Widget } from "../types";

function ChartEmpty() {
  return <p className="chart-empty">No content yet.</p>;
}

function DonutChart({ widget, data }: { widget: Widget; data: ChartSegment[] }) {
  const total = data.reduce((sum, segment) => sum + segment.value, 0);
  if (total <= 0) return <ChartEmpty />;

  const unit = widget.unit ?? "total";
  const radius = 43;
  const circumference = 2 * Math.PI * radius;
  const visibleSegments = data.filter((segment) => segment.value > 0);
  const gap = visibleSegments.length > 1 ? 4 : 0;
  let offset = 0;

  const description = data.map((segment) => `${segment.label}: ${segment.value}`).join(", ");

  return (
    <div className="donut-layout">
      <div className="donut-wrap">
        <svg
          className="donut-svg"
          viewBox="0 0 120 120"
          role="img"
          aria-label={`${widget.title}. ${description}. Total ${total} ${unit}.`}
        >
          <circle cx="60" cy="60" r={radius} fill="none" stroke="#eef1f6" strokeWidth="17" />
          <g transform="rotate(-90 60 60)">
            {data.map((segment, index) => {
              if (segment.value <= 0) return null;
              const fraction = segment.value / total;
              const rawLength = fraction * circumference;
              const dashLength = Math.max(rawLength - gap, 0.75);
              const dashOffset = -offset;
              offset += rawLength;

              return (
                <circle
                  key={`${segment.label}-${index}`}
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke={segment.color}
                  strokeWidth="17"
                  strokeDasharray={`${dashLength} ${circumference - dashLength}`}
                  strokeDashoffset={dashOffset}
                />
              );
            })}
          </g>
        </svg>
        <div className="donut-center" aria-hidden="true">
          <span className="donut-total">{total}</span>
          <span className="donut-unit">{unit}</span>
        </div>
      </div>

      <ul className="chart-legend" aria-label={`${widget.title} breakdown`}>
        {data.map((segment, index) => (
          <li className="legend-row" key={`${segment.label}-${index}`}>
            <span className="legend-dot" style={{ backgroundColor: segment.color }} aria-hidden="true" />
            <span className="legend-label">{segment.label}</span>
            <span className="legend-value">{segment.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BarChart({ widget, data }: { widget: Widget; data: ChartSegment[] }) {
  const maxValue = Math.max(...data.map((segment) => segment.value), 0);
  if (data.length === 0 || maxValue <= 0) return <ChartEmpty />;

  const unit = widget.unit ?? "";
  const description = data.map((segment) => `${segment.label}: ${segment.value} ${unit}`).join(", ");

  return (
    <div className="bar-chart" role="img" aria-label={`${widget.title}. ${description}.`}>
      <div className="bar-plot" aria-hidden="true">
        {data.map((segment, index) => (
          <div className="bar-col" key={`${segment.label}-${index}`}>
            <span className="bar-value">{segment.value}</span>
            <div className="bar-track">
              <div
                className="bar-fill"
                style={{
                  height: `${Math.max((segment.value / maxValue) * 100, 5)}%`,
                  backgroundColor: segment.color,
                }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="bar-labels" aria-hidden="true">
        {data.map((segment, index) => (
          <span className="bar-label" key={`${segment.label}-${index}`}>
            {segment.label}
          </span>
        ))}
      </div>
    </div>
  );
}

function StackedBarChart({ widget, data }: { widget: Widget; data: ChartSegment[] }) {
  const total = data.reduce((sum, segment) => sum + segment.value, 0);
  if (total <= 0) return <ChartEmpty />;

  const unit = widget.unit ?? "items";
  const description = data.map((segment) => `${segment.label}: ${segment.value}`).join(", ");

  return (
    <div className="stacked-chart" role="img" aria-label={`${widget.title}. ${total} ${unit}. ${description}.`}>
      <div className="stacked-meta" aria-hidden="true">
        <span>
          <strong>{total}</strong> {unit}
        </span>
        <span>by severity</span>
      </div>

      <div className="stacked-track" aria-hidden="true">
        {data.map((segment, index) =>
          segment.value > 0 ? (
            <span
              className="stacked-seg"
              key={`${segment.label}-${index}`}
              style={{ flexGrow: segment.value, backgroundColor: segment.color }}
              title={`${segment.label}: ${segment.value} ${unit}`}
            />
          ) : null,
        )}
      </div>

      <div className="stacked-legend" aria-hidden="true">
        {data.map((segment, index) => (
          <div className="stacked-legend-item" key={`${segment.label}-${index}`}>
            <span className="legend-dot" style={{ backgroundColor: segment.color }} />
            <div className="stacked-legend-copy">
              <span className="stacked-legend-label">{segment.label}</span>
              <span className="stacked-legend-value">{segment.value}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TextWidget({ text }: { text: string }) {
  return (
    <div className="text-widget">
      <span className="text-widget-icon" aria-hidden="true">
        <MessageSquareText size={18} />
      </span>
      <p>{text}</p>
    </div>
  );
}

export function WidgetChart({ widget }: { widget: Widget }) {
  if (widget.chart && widget.data && widget.data.length > 0) {
    if (widget.chart === "donut") return <DonutChart widget={widget} data={widget.data} />;
    if (widget.chart === "bar") return <BarChart widget={widget} data={widget.data} />;
    if (widget.chart === "stackedBar") return <StackedBarChart widget={widget} data={widget.data} />;
  }

  if (widget.text) return <TextWidget text={widget.text} />;

  return <ChartEmpty />;
}

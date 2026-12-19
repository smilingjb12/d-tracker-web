import { useState } from "react";

export type Day = { date: string; steps: number };

export function DailyStepsChart({ data }: { data: Day[] }) {
  const [selected, setSelected] = useState<string>();
  const active =
    data.find((day) => day.date === selected) ?? data[data.length - 1];
  const peak = Math.max(1, ...data.map((day) => day.steps)) * 1.15;
  const height = (day: Day) => (day.steps / peak) * 100;
  // Convex groups the seven daily maxima by UTC date.
  const date = new Date(active.date + "T12:00:00");
  const label =
    active.date === new Date().toISOString().slice(0, 10)
      ? "Today"
      : date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  return (
    <section>
      <div className="orbit-row">
        <h2>Last {data.length} days</h2>
        <span aria-live="polite">
          {label} · <b>{active.steps.toLocaleString()}</b>
        </span>
      </div>
      <div className="orbit-chart">
        <svg
          viewBox={`0 0 ${data.length * 100} 100`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polyline
            fill="none"
            stroke="var(--lime)"
            strokeWidth="3"
            vectorEffect="non-scaling-stroke"
            points={data
              .map((day, i) => `${i * 100 + 50},${100 - height(day)}`)
              .join(" ")}
          />
        </svg>
        {data.map((day) => {
          const name = new Date(day.date + "T12:00:00").toLocaleDateString(
            "en-GB",
            { weekday: "short" },
          );
          const title = `${name}, ${day.steps.toLocaleString()} steps`;
          return (
            <button
              key={day.date}
              aria-label={title}
              title={title}
              aria-pressed={day === active}
              onClick={() => setSelected(day.date)}
            >
              <span>
                <i style={{ bottom: height(day) + "%" }} />
              </span>
              {name}
            </button>
          );
        })}
      </div>
    </section>
  );
}

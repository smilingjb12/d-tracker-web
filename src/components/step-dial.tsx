import { Activity, Footprints } from "lucide-react";
import { Constants } from "@/constants";

export function StepDial({
  steps,
  welcome = false,
}: {
  steps?: number;
  welcome?: boolean;
}) {
  const goal = Constants.DAILY_STEPS_GOAL;
  const percent =
    steps === undefined ? undefined : Math.floor((steps / goal) * 100);
  const ticks = welcome ? 80 : Math.min(100, percent ?? 0);
  return (
    <div className="orbit-dial" aria-hidden={welcome}>
      <svg viewBox="0 0 300 260" aria-hidden="true">
        {Array.from({ length: 101 }, (_, i) => (
          <path
            key={i}
            d={i % 10 ? "M150 14V33" : "M150 8V33"}
            stroke={ticks > 0 && i <= ticks ? "var(--lime)" : "#404350"}
            strokeWidth={i % 10 ? 3.5 : 4}
            transform={`rotate(${-130 + 2.6 * i} 150 150)`}
          />
        ))}
        <path
          d="M70 217 A104 104 0 1 1 230 217"
          fill="none"
          stroke="#525865"
          strokeDasharray="1 5"
        />
      </svg>
      <div>
        {welcome ? (
          <Activity size={80} strokeWidth={1.6} />
        ) : (
          <>
            <Footprints />
            <strong>{steps?.toLocaleString() ?? "—"}</strong>
            <span>
              {steps === undefined
                ? "Steps unavailable"
                : steps >= goal
                  ? "Goal reached"
                  : `of ${goal.toLocaleString()} steps`}
            </span>
          </>
        )}
      </div>
      {percent !== undefined && <b>{percent}%</b>}
    </div>
  );
}

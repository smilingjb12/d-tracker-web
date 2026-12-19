import { ChevronRight, MapPin } from "lucide-react";
import { DailyStepsChart, type Day } from "../daily-steps-chart";
import { StepDial } from "../step-dial";
import { ReportStatus, placeName, type Report, type Places } from "../stats";

type Props = {
  latest: Report;
  now: number;
  week?: Day[];
  locations: Places;
  onLocation: () => void;
};

export default function DashboardView({
  latest,
  now,
  week,
  locations,
  onLocation,
}: Props) {
  const date = new Date(latest._creationTime);
  return (
    <div className="orbit-dashboard">
      <section>
        <div className="orbit-row">
          <h1>Daily activity</h1>
          <time dateTime={date.toISOString()}>
            {date.toLocaleDateString("en-GB", {
              weekday: "short",
              day: "numeric",
              month: "short",
            })}
          </time>
        </div>
        <StepDial steps={latest.steps} />
        <ReportStatus record={latest} now={now} />
      </section>
      <div className="orbit-summary">
        {week?.length ? <DailyStepsChart data={week} /> : null}
        <button className="orbit-place" onClick={onLocation}>
          <MapPin size={22} />
          <span>
            <small>Last location</small>
            <b>{placeName(latest, locations)}</b>
          </span>
          <ChevronRight size={19} />
        </button>
      </div>
    </div>
  );
}

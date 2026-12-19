import { BatteryFull, Clock3 } from "lucide-react";
import { formatDistanceStrict } from "date-fns";
import type { Doc } from "../../convex/_generated/dataModel";

export type Report = Doc<"records">;
export type Places = Doc<"knownLocations">[] | undefined;

export function placeName(record: Report, locations: Places) {
  const nearby = locations?.find(
    (loc) =>
      Math.round(loc.latitude * 1000) === Math.round(record.latitude * 1000) &&
      Math.round(loc.longitude * 1000) === Math.round(record.longitude * 1000),
  );
  return (
    nearby?.name ||
    record.place ||
    `${record.latitude.toFixed(3)}, ${record.longitude.toFixed(3)}`
  );
}

export function BatteryLevel({ power }: { power: number }) {
  return (
    <span
      className={power < 20 ? "orbit-low" : ""}
      aria-label={`Battery ${power}%`}
    >
      <BatteryFull size={19} />
      {power}%
    </span>
  );
}

export function ReportStatus({ record, now }: { record: Report; now: number }) {
  const age = now - record._creationTime;
  const elapsed =
    age < 60000
      ? "just now"
      : age < 3600000
        ? Math.floor(age / 60000) + " min ago"
        : formatDistanceStrict(record._creationTime, now, { addSuffix: true });
  return (
    <div className="orbit-status">
      <span title={new Date(record._creationTime).toLocaleString()}>
        <Clock3 size={15} />
        Updated {elapsed}
      </span>
      <BatteryLevel power={record.power} />
    </div>
  );
}

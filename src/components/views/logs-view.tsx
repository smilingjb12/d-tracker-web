import { format, isSameDay } from "date-fns";
import { ChevronRight, ExternalLink } from "lucide-react";
import { BatteryLevel, placeName, type Report, type Places } from "../stats";
import LoadingIndicator from "../loading-indicator";
import { Fragment } from "react";

type Props = {
  records: Report[];
  locations: Places;
  onLocation: (id: Report["_id"]) => void;
  loading: boolean;
  onMore?: () => void;
};

export default function LogsView({
  records,
  locations,
  onLocation,
  loading,
  onMore,
}: Props) {
  return (
    <section className="orbit-history">
      <h1>History</h1>
      {records.map((record, i) => {
        const date = new Date(record._creationTime);
        const name = placeName(record, locations);
        return (
          <Fragment key={record._id}>
            {(!i || !isSameDay(date, records[i - 1]._creationTime)) && (
              <h2>{format(date, "EEEE, d MMM yyyy")}</h2>
            )}
            <div className="orbit-record">
              <button onClick={() => onLocation(record._id)}>
                <time dateTime={date.toISOString()}>
                  {format(date, "HH:mm")}
                </time>
                <span>
                  <b>{name}</b>
                  <small>
                    {record.steps === undefined
                      ? "Steps unavailable"
                      : record.steps.toLocaleString() + " steps"}
                  </small>
                </span>
                <BatteryLevel power={record.power} />
                <ChevronRight size={16} />
              </button>
              <a
                aria-label={`Open ${name} in Google Maps`}
                title="Open in Google Maps"
                target="_blank"
                rel="noopener noreferrer"
                href={`https://www.google.com/maps?q=${record.latitude},${record.longitude}`}
              >
                <ExternalLink size={16} />
              </a>
            </div>
          </Fragment>
        );
      })}
      {loading && <LoadingIndicator />}
      {onMore && (
        <button className="orbit-action" onClick={onMore}>
          Load more
        </button>
      )}
    </section>
  );
}

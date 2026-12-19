import { lazy, Suspense } from "react";
import { ArrowLeft, ArrowRight, Footprints } from "lucide-react";
import { format } from "date-fns";
import { BatteryLevel, placeName, type Report, type Places } from "../stats";
import { GeocodedLocation } from "../geocoded-location";
import LoadingIndicator from "../loading-indicator";

const LocationMap = lazy(() => import("../location-map"));
type Props = {
  records: Report[];
  index: number;
  locations: Places;
  onSelect: (id?: Report["_id"]) => void;
  onHistory: () => void;
};

export default function MapView({
  records,
  index,
  locations,
  onSelect,
  onHistory,
}: Props) {
  const record = records[index];
  const date = new Date(record._creationTime);
  return (
    <section className="orbit-map">
      <Suspense fallback={<LoadingIndicator className="orbit-map-frame" />}>
        <LocationMap records={records} index={index} onSelect={onSelect} />
      </Suspense>
      <div>
        <div className="orbit-row">
          <h1>{placeName(record, locations)}</h1>
          <time dateTime={date.toISOString()}>{format(date, "HH:mm")}</time>
        </div>
        <p>
          {index ? "Earlier location" : "Last location"} ·{" "}
          {format(date, "d MMM yyyy")}
        </p>
        {index === 0 && (
          <GeocodedLocation
            key={record._id}
            latitude={record.latitude}
            longitude={record.longitude}
          />
        )}
        <div className="orbit-status">
          <span>
            <Footprints size={17} />
            {record.steps === undefined
              ? "Steps unavailable"
              : record.steps.toLocaleString() + " steps"}
          </span>
          <BatteryLevel power={record.power} />
        </div>
        <div className="orbit-row">
          <button
            disabled={index >= records.length - 1}
            onClick={() => onSelect(records[index + 1]._id)}
          >
            <ArrowLeft size={17} /> Earlier
          </button>
          <button onClick={index ? () => onSelect() : onHistory}>
            {index ? "Latest location" : "Full history"}{" "}
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </section>
  );
}

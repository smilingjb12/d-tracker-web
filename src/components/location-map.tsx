import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import type { Report } from "./stats";

const pin = L.divIcon({
  className: "orbit-pin",
  iconSize: [40, 40],
  iconAnchor: [20, 40],
  html: '<svg viewBox="0 0 40 40"><path fill="#c5f776" stroke="#fff" stroke-width="2" d="M20 39C15 34 3 24 3 18a17 17 0 1 1 34 0c0 6-12 16-17 21Z"/><circle cx="20" cy="18" r="6" fill="#12141d"/></svg>',
});

type Props = {
  records: Report[];
  index: number;
  onSelect: (id: Report["_id"]) => void;
};
export default function LocationMap({ records, index, onSelect }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const select = useRef(onSelect);
  useEffect(() => {
    select.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    const el = container.current!;
    const instance = L.map(el, { zoomControl: false });
    map.current = instance;
    L.control.zoom({ position: "bottomright" }).addTo(instance);
    L.tileLayer(
      "https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png",
      {
        attribution:
          '&copy; <a href="https://stadiamaps.com/">Stadia Maps</a> &copy; <a href="https://openmaptiles.org/">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 20,
      },
    ).addTo(instance);
    const observer = new ResizeObserver(() => instance.invalidateSize());
    observer.observe(el);
    return () => {
      observer.disconnect();
      instance.remove();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    const instance = map.current!;
    const layer = L.layerGroup().addTo(instance);
    const point = (r: Report): L.LatLngTuple => [r.latitude, r.longitude];
    const recent = records.slice(index, index + 5);
    instance.setView(point(records[index]), instance.getZoom() ?? 17);
    L.polyline(recent.map(point), {
      color: "#c5f776",
      weight: 3,
      dashArray: "5 6",
    }).addTo(layer);
    recent
      .slice(1)
      .reverse()
      .forEach((r) => {
        L.circleMarker(point(r), {
          radius: 6,
          color: "#fff",
          weight: 2,
          fillColor: "#c5f776",
          fillOpacity: 1,
        })
          .on("click", () => select.current(r._id))
          .addTo(layer);
      });
    L.marker(point(records[index]), {
      icon: pin,
      title: index ? "Earlier location" : "Last location",
    }).addTo(layer);
    return () => {
      layer.remove();
    };
  }, [records, index]);
  return <div className="orbit-map-frame" ref={container} />;
}

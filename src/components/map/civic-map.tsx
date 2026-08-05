import { MapContainer, TileLayer, CircleMarker, Tooltip, useMap } from "react-leaflet";
import { useEffect } from "react";
import "leaflet/dist/leaflet.css";
import type { IssueItem } from "@/lib/services/issue-service";

const TONE: Record<string, string> = {
  reported: "#dc2626",
  assigned: "#d97706",
  in_progress: "#d97706",
  reopened: "#db2777",
  resolved: "#059669",
  confirmed: "#0f766e",
};

function FitToIssues({ issues }: { issues: IssueItem[] }) {
  const map = useMap();
  useEffect(() => {
    if (issues.length === 0) return;
    const bounds = issues.map((i) => [i.latitude, i.longitude] as [number, number]);
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 14 });
  }, [issues, map]);
  return null;
}

export default function CivicMap({
  issues,
  center,
  selectedId,
  onSelect,
}: {
  issues: IssueItem[];
  center: [number, number];
  selectedId?: string | null;
  onSelect: (issue: IssueItem) => void;
}) {
  return (
    <MapContainer
      center={center}
      zoom={12}
      scrollWheelZoom
      className="h-[520px] w-full rounded-2xl"
      style={{ background: "#eef2f0" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
      />
      <FitToIssues issues={issues} />
      {issues.map((item) => {
        const color = TONE[item.status] ?? "#dc2626";
        const isSelected = selectedId === item.id;
        return (
          <CircleMarker
            key={item.id}
            center={[item.latitude, item.longitude]}
            radius={isSelected ? 13 : 9}
            pathOptions={{
              color: isSelected ? "#0f766e" : "#ffffff",
              weight: isSelected ? 4 : 2,
              fillColor: color,
              fillOpacity: 0.95,
            }}
            eventHandlers={{ click: () => onSelect(item) }}
          >
            <Tooltip direction="top" offset={[0, -8]}>
              <span style={{ fontWeight: 700 }}>{item.tracking_id}</span> — {item.title}
            </Tooltip>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}

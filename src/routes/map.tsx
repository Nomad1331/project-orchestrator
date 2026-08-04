import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PhaseNotice } from "@/components/page-shell";
import { StatusBadge } from "@/components/status-badge";
import { authority } from "@/config/authority";

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: `Live issue map — ${authority.city} | ${authority.productName}` },
      {
        name: "description",
        content: `See open, in-progress and resolved civic issues across ${authority.city} on a live status-coded map.`,
      },
      { property: "og:title", content: `Live civic issue map for ${authority.city}` },
      {
        property: "og:description",
        content: "Red is pending, amber is in progress, green is resolved — updated in real time.",
      },
    ],
  }),
  component: MapPage,
});

function MapPage() {
  return (
    <PageShell
      eyebrow="Everyone"
      title="Live issue map"
      lede={`Every reported issue in ${authority.city}, colour-coded by status and updated as officials move work forward.`}
      width="wide"
      actions={
        <div className="flex flex-wrap gap-2">
          <StatusBadge status="reported" size="sm" />
          <StatusBadge status="in_progress" size="sm" />
          <StatusBadge status="resolved" size="sm" />
        </div>
      }
    >
      <PhaseNotice
        phase="Phase 5 — live map & transparency"
        items={[
          "Interactive city map with status-coloured, clustered pins",
          "Filter by category, status, age and department",
          "Tap a pin for the public issue record with no citizen identity attached",
          "Real-time updates as statuses change anywhere in the system",
        ]}
      />
    </PageShell>
  );
}

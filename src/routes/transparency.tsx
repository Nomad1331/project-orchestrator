import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PhaseNotice } from "@/components/page-shell";
import { authority } from "@/config/authority";

export const Route = createFileRoute("/transparency")({
  head: () => ({
    meta: [
      { title: `${authority.city} civic performance — ${authority.productName}` },
      {
        name: "description",
        content: `Public accountability dashboard for ${authority.authorityName}: resolution times, category breakdowns, hotspots and department performance.`,
      },
      { property: "og:title", content: `${authority.city} civic performance dashboard` },
      {
        property: "og:description",
        content: "Aggregate resolution data for the whole city, with zero personal information.",
      },
    ],
  }),
  component: TransparencyPage,
});

function TransparencyPage() {
  return (
    <PageShell
      eyebrow="Public & press"
      title="City performance"
      lede={`How ${authority.authorityName} is actually doing — aggregate figures only, no citizen identities.`}
      width="wide"
    >
      <PhaseNotice
        phase="Phase 5 — live map & transparency"
        items={[
          "Total issues, open backlog and median resolution time",
          "Resolution-time trend over the last twelve months",
          "Category breakdown and geographic hotspots",
          "Department-level performance and escalation counts",
        ]}
      />
    </PageShell>
  );
}

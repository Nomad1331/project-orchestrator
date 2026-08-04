import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PhaseNotice } from "@/components/page-shell";
import { authority } from "@/config/authority";

export const Route = createFileRoute("/official")({
  head: () => ({
    meta: [
      { title: `Official dashboard — ${authority.authorityShortName} | ${authority.productName}` },
      {
        name: "description",
        content: `Work queue for ${authority.authorityName} staff: triage by urgency, move issues through the lifecycle, and close them with photo proof.`,
      },
      { property: "og:title", content: `${authority.authorityShortName} official dashboard` },
      {
        property: "og:description",
        content: "An operational queue for municipal staff, built for repeated daily use.",
      },
    ],
  }),
  component: OfficialPage,
});

function OfficialPage() {
  return (
    <PageShell
      eyebrow={authority.authorityShortName}
      title="Official dashboard"
      lede="Your department's queue, sorted so the oldest and most severe work never gets buried."
      width="wide"
    >
      <PhaseNotice
        phase="Phase 4 — official dashboard"
        items={[
          "Incoming queue filtered by urgency, category, age and location",
          "One-click lifecycle transitions with an auditable reason",
          "Photo proof upload on resolution",
          "Workload and overdue overview with a clear explanation for every escalation flag",
        ]}
      />
    </PageShell>
  );
}

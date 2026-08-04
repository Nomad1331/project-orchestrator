import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PhaseNotice } from "@/components/page-shell";
import { authority } from "@/config/authority";

export const Route = createFileRoute("/track")({
  head: () => ({
    meta: [
      { title: `Track a complaint by ID — ${authority.productName}` },
      {
        name: "description",
        content: `Enter a ${authority.trackingPrefix} tracking ID to see the full, tamper-evident status history of any civic complaint.`,
      },
      { property: "og:title", content: "Track a civic complaint by ID" },
      {
        property: "og:description",
        content: "Every status change, timestamped and verifiable — no account required.",
      },
    ],
  }),
  component: TrackPage,
});

function TrackPage() {
  return (
    <PageShell
      eyebrow="Everyone"
      title="Track by ID"
      lede={`Have a code like ${authority.trackingPrefix}-7K3QD2? Look up the full status history — no account needed.`}
    >
      <PhaseNotice
        phase="Phase 3 — citizen experience"
        items={[
          "Tracking ID lookup with the complete lifecycle timeline",
          "Before-and-after photo proof where the work is done",
          "Verifiable hash-chained audit trail for every status change",
          "Confirm or reopen directly from the tracking view when you filed it",
        ]}
      />
    </PageShell>
  );
}

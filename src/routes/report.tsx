import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PhaseNotice } from "@/components/page-shell";
import { authority } from "@/config/authority";

export const Route = createFileRoute("/report")({
  head: () => ({
    meta: [
      { title: `Report a civic issue — ${authority.productName}` },
      {
        name: "description",
        content: `Report a pothole, streetlight, garbage or water problem in ${authority.city} in under a minute and get a tracking ID instantly.`,
      },
      { property: "og:title", content: `Report a civic issue in ${authority.city}` },
      {
        property: "og:description",
        content: "Category, location, photo, one line of context. You get a tracking ID instantly.",
      },
    ],
  }),
  component: ReportPage,
});

function ReportPage() {
  return (
    <PageShell
      eyebrow="Citizens"
      title="Report an issue"
      lede="Pick a category, confirm the location, attach a photo. Under a minute, start to finish."
    >
      <PhaseNotice
        phase="Phase 3 — citizen experience"
        items={[
          "One-screen form: category, current location by default, photo, short description",
          "Photo-based category and severity suggestion before you submit",
          "Nearby duplicate detection with an 'add my voice' option instead of a new report",
          "Instant human-readable tracking ID on submit",
        ]}
      />
    </PageShell>
  );
}

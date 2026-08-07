import { useState, useEffect, lazy, Suspense } from "react";
import { createFileRoute, Link, ClientOnly } from "@tanstack/react-router";
import { PageShell } from "@/components/page-shell";
import { StatusBadge } from "@/components/status-badge";
import { authority, categories } from "@/config/authority";
import { fetchAllIssues, type IssueItem } from "@/lib/services/issue-service";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, ArrowRight, Navigation, Calendar, Layers } from "lucide-react";

const CivicMap = lazy(() => import("@/components/map/civic-map"));

/** Geographic centre of the authority's jurisdiction. */
const CITY_CENTER: [number, number] = [authority.centre.lat, authority.centre.lng];

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: `Live issue map — ${authority.city} | ${authority.productName}` },
      {
        name: "description",
        content: `See open, in-progress and resolved civic issues across ${authority.city} on a live status-coded map.`,
      },
      { property: "og:title", content: `Live civic issue map — ${authority.city}` },
      {
        property: "og:description",
        content: `Every complaint filed with ${authority.authorityName}, plotted and colour-coded by status.`,
      },
    ],
  }),
  component: MapPage,
});

function MapSkeleton() {
  return (
    <div className="flex h-[520px] items-center justify-center rounded-2xl border border-border bg-secondary/40 text-xs text-muted-foreground">
      <span className="flex items-center gap-2">
        <Layers className="size-4" /> Loading {authority.city} basemap…
      </span>
    </div>
  );
}

export function MapPage() {
  const [issues, setIssues] = useState<IssueItem[]>([]);
  const [selectedIssue, setSelectedIssue] = useState<IssueItem | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("all");

  useEffect(() => {
    fetchAllIssues().then((data) => {
      setIssues(data);
      setSelectedIssue(data[0] ?? null);
    });
  }, []);

  const filteredIssues = issues.filter(
    (i) => activeCategory === "all" || i.category === activeCategory
  );

  return (
    <PageShell
      eyebrow="Everyone"
      title={`Live issue map — ${authority.city}`}
      lede="Every reported issue plotted on the real street map, colour-coded by status (Red = Pending, Amber = In Progress, Green = Resolved)."
      width="wide"
      actions={
        <div className="flex flex-wrap gap-2">
          <StatusBadge status="reported" size="sm" />
          <StatusBadge status="in_progress" size="sm" />
          <StatusBadge status="resolved" size="sm" />
        </div>
      }
    >
      <div className="space-y-6">
        {/* Category Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveCategory("all")}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
              activeCategory === "all"
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-muted-foreground hover:bg-secondary/80"
            }`}
          >
            All Categories ({issues.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => setActiveCategory(cat.slug)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                activeCategory === cat.slug
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:bg-secondary/80"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Real geographic map */}
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-lift lg:col-span-2">
            <ClientOnly fallback={<MapSkeleton />}>
              <Suspense fallback={<MapSkeleton />}>
                <CivicMap
                  issues={filteredIssues}
                  center={CITY_CENTER}
                  selectedId={selectedIssue?.id ?? null}
                  onSelect={setSelectedIssue}
                />
              </Suspense>
            </ClientOnly>
          </div>

          {/* Issue Inspector */}
          <div className="space-y-4">
            {selectedIssue ? (
              <Card className="space-y-4 border-border bg-card p-6 shadow-lift">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-primary">
                    {selectedIssue.tracking_id}
                  </span>
                  <StatusBadge status={selectedIssue.status} />
                </div>

                <h3 className="font-display text-lg font-bold">{selectedIssue.title}</h3>
                <p className="text-xs text-muted-foreground">{selectedIssue.description}</p>

                {selectedIssue.photo_url && (
                  <img
                    src={selectedIssue.photo_url}
                    alt={`Reported issue at ${selectedIssue.address ?? authority.city}`}
                    className="h-40 w-full rounded-lg border border-border object-cover"
                  />
                )}

                <div className="space-y-2 border-t border-border pt-3 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="size-3.5 text-foreground" />
                    <span>{selectedIssue.address}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="size-3.5 text-foreground" />
                    <span>Reported: {new Date(selectedIssue.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Navigation className="size-3.5 text-foreground" />
                    <span>
                      Coordinates: {selectedIssue.latitude}, {selectedIssue.longitude}
                    </span>
                  </div>
                </div>

                <Button asChild className="w-full gap-2">
                  <Link to="/track" search={{ id: selectedIssue.tracking_id }}>
                    Full Audit History <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </Card>
            ) : (
              <Card className="border-border bg-card p-6 text-center text-muted-foreground">
                Select any map pin to inspect public issue details.
              </Card>
            )}
          </div>
        </div>
      </div>
    </PageShell>
  );
}

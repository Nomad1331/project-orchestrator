import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/page-shell";
import { StatusBadge } from "@/components/status-badge";
import { authority, categories } from "@/config/authority";
import { fetchAllIssues, type IssueItem } from "@/lib/services/issue-service";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Filter, ArrowRight, Layers, Navigation, Calendar } from "lucide-react";

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: `Live issue map — ${authority.city} | ${authority.productName}` },
      {
        name: "description",
        content: `See open, in-progress and resolved civic issues across ${authority.city} on a live status-coded map.`,
      },
    ],
  }),
  component: MapPage,
});

export function MapPage() {
  const [issues, setIssues] = useState<IssueItem[]>([]);
  const [selectedIssue, setSelectedIssue] = useState<IssueItem | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("all");

  useEffect(() => {
    fetchAllIssues().then((data) => {
      setIssues(data);
      if (data.length > 0) setSelectedIssue(data[0]);
    });
  }, []);

  const filteredIssues = issues.filter(
    (i) => activeCategory === "all" || i.category === activeCategory
  );

  return (
    <PageShell
      eyebrow="Everyone"
      title={`Live issue map — ${authority.city}`}
      lede="Every reported issue, colour-coded by status (Red = Pending, Amber = In Progress, Green = Resolved)."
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

        {/* Map & Detail Container */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Main Visual Map Canvas Surface */}
          <div className="relative min-h-[500px] rounded-2xl border border-border bg-card shadow-lift civic-grid overflow-hidden lg:col-span-2">
            <div className="absolute top-4 left-4 z-10 flex items-center gap-2 rounded-lg bg-background/90 px-3 py-2 text-xs font-medium backdrop-blur shadow-sm border border-border">
              <Layers className="size-4 text-primary" />
              <span>{authority.city} Civic Grid Vector Map</span>
            </div>

            {/* Map Grid Pin Plotting Simulation */}
            <div className="absolute inset-0 p-8 flex flex-wrap items-center justify-around gap-8">
              {filteredIssues.map((item, idx) => {
                const isSelected = selectedIssue?.id === item.id;
                let colorBg = "bg-pending text-pending-foreground";
                if (item.status === "in_progress") colorBg = "bg-progress text-progress-foreground";
                if (item.status === "resolved" || item.status === "confirmed")
                  colorBg = "bg-resolved text-resolved-foreground";

                return (
                  <button
                    key={item.id}
                    onClick={() => setSelectedIssue(item)}
                    className={`group relative flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold transition-all transform hover:scale-110 ${colorBg} ${
                      isSelected ? "ring-4 ring-primary shadow-lg scale-110 z-20" : "shadow-md opacity-90"
                    }`}
                  >
                    <span className="size-2 rounded-full bg-current pulse-dot" />
                    <span>{item.tracking_id}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Issue Drawer / Inspector */}
          <div className="space-y-4">
            {selectedIssue ? (
              <Card className="border-border bg-card p-6 shadow-lift space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-primary">{selectedIssue.tracking_id}</span>
                  <StatusBadge status={selectedIssue.status} />
                </div>

                <h3 className="font-display text-lg font-bold">{selectedIssue.title}</h3>
                <p className="text-xs text-muted-foreground">{selectedIssue.description}</p>

                {selectedIssue.photo_url && (
                  <img
                    src={selectedIssue.photo_url}
                    alt="Issue location photo"
                    className="h-40 w-full object-cover rounded-lg border border-border"
                  />
                )}

                <div className="space-y-2 text-xs text-muted-foreground border-t border-border pt-3">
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
                    <span>Coordinates: {selectedIssue.latitude}, {selectedIssue.longitude}</span>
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

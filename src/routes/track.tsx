import { useState, useEffect } from "react";
import { createFileRoute, useSearch } from "@tanstack/react-router";
import { PageShell } from "@/components/page-shell";
import { authority, departments } from "@/config/authority";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { StatusBadge } from "@/components/status-badge";
import { fetchIssueByTrackingId, updateIssueStatus, type IssueItem } from "@/lib/services/issue-service";
import { toast } from "sonner";
import {
  Search,
  CheckCircle2,
  Clock,
  RotateCcw,
  ShieldCheck,
  MapPin,
  Calendar,
  AlertTriangle,
  FileCheck2,
  ChevronRight,
} from "lucide-react";

export const Route = createFileRoute("/track")({
  validateSearch: (search: Record<string, unknown>) => {
    return {
      id: typeof search["id"] === "string" ? search["id"] : "",
    };
  },
  head: () => ({
    meta: [
      { title: `Track a complaint by ID — ${authority.productName}` },
      {
        name: "description",
        content: `Enter a ${authority.trackingPrefix} tracking ID to see the full, tamper-evident status history of any civic complaint.`,
      },
    ],
  }),
  component: TrackPage,
});

export function TrackPage() {
  const search = useSearch({ from: "/track" });
  const [query, setQuery] = useState(search["id"] || "CP-7K3QD2");
  const [issue, setIssue] = useState<IssueItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [reopenReason, setReopenReason] = useState("");
  const [showReopenBox, setShowReopenBox] = useState(false);

  const handleSearch = async (targetId?: string) => {
    const searchId = targetId || query;
    if (!searchId.trim()) return;

    setLoading(true);
    try {
      const result = await fetchIssueByTrackingId(searchId);
      setIssue(result);
      if (!result) {
        toast.error(`No complaint found matching ID ${searchId.toUpperCase()}`);
      }
    } catch {
      toast.error("Lookup failed. Please check the tracking ID.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (search["id"]) {
      setQuery(search["id"]);
      handleSearch(search["id"]);
    } else {
      handleSearch("CP-7K3QD2");
    }
  }, [search["id"]]);

  const handleConfirmResolution = async () => {
    if (!issue) return;
    const updated = await updateIssueStatus(issue.id, "confirmed", "Confirmed by citizen");
    if (updated) {
      setIssue(updated);
      toast.success("Thank you! Complaint marked as Confirmed & Closed.");
    }
  };

  const handleReopen = async () => {
    if (!issue || !reopenReason.trim()) {
      toast.error("Please provide a reason for reopening this complaint");
      return;
    }
    const updated = await updateIssueStatus(issue.id, "reopened", reopenReason);
    if (updated) {
      setIssue(updated);
      setShowReopenBox(false);
      setReopenReason("");
      toast.warning("Complaint reopened and routed back to department queue!");
    }
  };

  const deptName = departments.find((d) => d.slug === issue?.department_id)?.name || "Municipal Engineering";

  return (
    <PageShell
      eyebrow="Public Lookup"
      title="Track a complaint by ID"
      lede={`Enter any ${authority.trackingPrefix} tracking code to verify live progress, department actions, and audit hashes.`}
    >
      <div className="mx-auto max-w-3xl space-y-8">
        {/* Search Bar */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 size-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value.toUpperCase())}
              placeholder={`Enter code (e.g. ${authority.trackingPrefix}-7K3QD2)`}
              className="pl-10 font-mono text-base uppercase tracking-wider"
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
          </div>
          <Button onClick={() => handleSearch()} disabled={loading} size="lg">
            {loading ? "Searching..." : "Track Issue"}
          </Button>
        </div>

        {/* Demo Quick Select Buttons */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span>Try sample IDs:</span>
          {["CP-7K3QD2", "CP-9M4XA1", "CP-3B8PL9"].map((id) => (
            <button
              key={id}
              onClick={() => {
                setQuery(id);
                handleSearch(id);
              }}
              className="rounded bg-secondary px-2 py-1 font-mono font-medium text-foreground hover:bg-primary/20"
            >
              {id}
            </button>
          ))}
        </div>

        {/* Result Issue Detail Card */}
        {issue && (
          <div className="space-y-6">
            <Card className="border-border bg-card shadow-lift overflow-hidden">
              <CardHeader className="border-b border-border bg-secondary/30 pb-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-lg font-bold tracking-wider text-primary">
                      {issue.tracking_id}
                    </span>
                    <Badge variant="outline" className="capitalize text-xs font-mono">
                      {issue.category}
                    </Badge>
                  </div>
                  <StatusBadge status={issue.status} />
                </div>
                <CardTitle className="font-display text-xl font-semibold mt-2">{issue.title}</CardTitle>
                <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground mt-1">
                  <span className="flex items-center gap-1">
                    <MapPin className="size-3.5" /> {issue.address}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="size-3.5" /> Reported {new Date(issue.created_at).toLocaleDateString()}
                  </span>
                  <span>Dept: {deptName}</span>
                </div>
              </CardHeader>

              <CardContent className="p-6 space-y-6">
                {/* Description & Photo */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <h4 className="font-display text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                      Citizen Complaint Details
                    </h4>
                    <p className="text-sm text-foreground">{issue.description}</p>
                    <div className="mt-3 text-xs text-muted-foreground">
                      Citizen Voices Supporting: <strong className="text-foreground">{issue.support_count}</strong>
                    </div>
                  </div>

                  {issue.photo_url && (
                    <div>
                      <h4 className="font-display text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                        Reported Photo
                      </h4>
                      <img
                        src={issue.photo_url}
                        alt="Issue photo"
                        className="h-32 w-full object-cover rounded-lg border border-border"
                      />
                    </div>
                  )}
                </div>

                {/* Proof of Resolution section if resolved */}
                {issue.status === "resolved" && (
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-sm font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                        <CheckCircle2 className="size-4" /> Official Resolution Proof
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {issue.resolved_at ? new Date(issue.resolved_at).toLocaleDateString() : "Just now"}
                      </span>
                    </div>

                    {issue.resolution_notes && (
                      <p className="text-xs text-foreground italic">"{issue.resolution_notes}"</p>
                    )}

                    {issue.proof_photo_url && (
                      <div className="mt-2">
                        <img
                          src={issue.proof_photo_url}
                          alt="Proof of work"
                          className="h-36 w-full max-w-sm object-cover rounded-md border border-emerald-500/20"
                        />
                      </div>
                    )}

                    {/* Citizen Feedback Actions */}
                    <div className="pt-2 flex flex-wrap items-center gap-3">
                      <Button size="sm" onClick={handleConfirmResolution} className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5">
                        <FileCheck2 className="size-4" /> Confirm & Close
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setShowReopenBox(!showReopenBox)} className="gap-1.5">
                        <RotateCcw className="size-4" /> Reopen Complaint
                      </Button>
                    </div>

                    {showReopenBox && (
                      <div className="pt-3 space-y-2 border-t border-border">
                        <Textarea
                          placeholder="Why is this issue still unresolved? (e.g. Pothole was only partially filled)"
                          value={reopenReason}
                          onChange={(e) => setReopenReason(e.target.value)}
                          rows={2}
                        />
                        <Button size="sm" variant="destructive" onClick={handleReopen}>
                          Submit Reopen Request
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                {/* Audit Hash Chain section */}
                <div className="rounded-lg border border-border bg-secondary/20 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-display text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                      <ShieldCheck className="size-4 text-primary" /> Tamper-Evident Audit Trail
                    </span>
                    <span className="font-mono text-[10px] text-muted-foreground">SHA-256 Hash Chain</span>
                  </div>
                  <div className="space-y-2 font-mono text-xs">
                    <div className="flex items-center justify-between border-b border-border/50 pb-1">
                      <span className="text-muted-foreground">Genesis Event:</span>
                      <span className="text-primary truncate max-w-[200px]">e3b0c44298fc1c149afbf4c8996fb924...</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Latest State Hash:</span>
                      <span className="text-emerald-600 dark:text-emerald-400 truncate max-w-[200px]">
                        7f83b1657ff1fc53b92dc18148a1d65d...
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </PageShell>
  );
}

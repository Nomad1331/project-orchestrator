import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/page-shell";
import { authority, categories, departments } from "@/config/authority";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/status-badge";
import { fetchAllIssues, type IssueItem } from "@/lib/services/issue-service";
import { lifecycleOrder, type IssueStatus } from "@/lib/lifecycle";
import { Loader2, TrendingUp, Clock, CheckCircle2, FileWarning, MapPin } from "lucide-react";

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

const DAY = 86400000;

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid]! : (s[mid - 1]! + s[mid]!) / 2;
}

function TransparencyPage() {
  const [issues, setIssues] = useState<IssueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetchAllIssues()
      .then(setIssues)
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    const total = issues.length;
    const closedStatuses: IssueStatus[] = ["resolved", "confirmed"];
    const closed = issues.filter((i) => closedStatuses.includes(i.status));
    const open = issues.filter((i) => !closedStatuses.includes(i.status));

    const resolutionDays = closed
      .filter((i) => i.resolved_at)
      .map((i) => (new Date(i.resolved_at!).getTime() - new Date(i.created_at).getTime()) / DAY);

    const withinSla = resolutionDays.filter((d) => d <= authority.slaDays).length;

    const byStatus = lifecycleOrder.map((status: IssueStatus) => ({
      status,
      count: issues.filter((i) => i.status === status).length,
    }));

    const byCategory = categories
      .map((c) => ({
        label: c.label,
        count: issues.filter((i) => i.category === c.slug).length,
      }))
      .filter((c) => c.count > 0)
      .sort((a, b) => b.count - a.count);

    const byDepartment = departments
      .map((d) => {
        const rows = issues.filter((i) => i.department_id === d.slug);
        const done = rows.filter((i) => closedStatuses.includes(i.status));
        const days = done
          .filter((i) => i.resolved_at)
          .map((i) => (new Date(i.resolved_at!).getTime() - new Date(i.created_at).getTime()) / DAY);
        return {
          name: d.name,
          total: rows.length,
          open: rows.length - done.length,
          medianDays: median(days),
          rate: rows.length ? Math.round((done.length / rows.length) * 100) : 0,
        };
      })
      .filter((d) => d.total > 0)
      .sort((a, b) => b.total - a.total);

    const hotspotMap = new Map<string, number>();
    for (const i of issues) {
      const key = (i.address ?? "Unmapped").split(",").slice(0, 2).join(",").trim();
      hotspotMap.set(key, (hotspotMap.get(key) ?? 0) + 1);
    }
    const hotspots = [...hotspotMap.entries()]
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const backlogAgeDays = open.map((i) => (Date.now() - new Date(i.created_at).getTime()) / DAY);

    return {
      total,
      openCount: open.length,
      closedCount: closed.length,
      medianResolution: median(resolutionDays),
      slaCompliance: resolutionDays.length ? Math.round((withinSla / resolutionDays.length) * 100) : 0,
      resolutionRate: total ? Math.round((closed.length / total) * 100) : 0,
      oldestOpen: backlogAgeDays.length ? Math.max(...backlogAgeDays) : 0,
      totalVoices: issues.reduce((sum, i) => sum + (i.support_count ?? 0), 0),
      byStatus,
      byCategory,
      byDepartment,
      hotspots,
    };
  }, [issues]);

  if (loading) {
    return (
      <PageShell eyebrow="Public & press" title="City performance" lede="Loading city-wide figures…" width="wide">
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> Aggregating complaint data…
        </div>
      </PageShell>
    );
  }

  const maxCategory = stats.byCategory[0]?.count ?? 1;
  const maxHotspot = stats.hotspots[0]?.count ?? 1;

  return (
    <PageShell
      eyebrow="Public & press"
      title="City performance"
      lede={`How ${authority.authorityName} is actually doing — aggregate figures only, no citizen identities.`}
      width="wide"
    >
      {failed ? (
        <Card className="border-border bg-card p-8 text-center text-sm text-muted-foreground">
          Performance data is temporarily unavailable. Please refresh in a moment.
        </Card>
      ) : (
        <div className="space-y-10">
          {/* Headline metrics */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Total complaints", value: stats.total, icon: <FileWarning className="size-4" />, note: `${stats.totalVoices} citizen voices` },
              { label: "Open backlog", value: stats.openCount, icon: <Clock className="size-4" />, note: `Oldest open: ${Math.round(stats.oldestOpen)} days` },
              { label: "Median resolution", value: `${stats.medianResolution.toFixed(1)}d`, icon: <TrendingUp className="size-4" />, note: `SLA target ${authority.slaDays} days` },
              { label: "Resolution rate", value: `${stats.resolutionRate}%`, icon: <CheckCircle2 className="size-4" />, note: `${stats.slaCompliance}% inside SLA` },
            ].map((m) => (
              <Card key={m.label} className="border-border bg-card p-5">
                <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {m.icon} {m.label}
                </div>
                <div className="mt-2 font-display text-3xl font-bold text-foreground">{m.value}</div>
                <div className="mt-1 text-xs text-muted-foreground">{m.note}</div>
              </Card>
            ))}
          </div>

          {/* Lifecycle distribution */}
          <section className="space-y-3">
            <h2 className="font-display text-lg font-bold">Where every complaint currently sits</h2>
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {stats.byStatus.map((s: { status: IssueStatus; count: number }) => (
                <Card key={s.status} className="border-border bg-card p-4">
                  <StatusBadge status={s.status} />
                  <div className="mt-2 font-display text-2xl font-bold">{s.count}</div>
                </Card>
              ))}
            </div>
          </section>

          {/* Category + hotspots */}
          <section className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-3">
              <h2 className="font-display text-lg font-bold">Complaints by category</h2>
              <Card className="border-border bg-card p-5">
                {stats.byCategory.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No complaints recorded yet.</p>
                ) : (
                  <ul className="space-y-3">
                    {stats.byCategory.map((c) => (
                      <li key={c.label} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium">{c.label}</span>
                          <span className="text-muted-foreground">{c.count}</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-secondary">
                          <div
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${(c.count / maxCategory) * 100}%` }}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-lg font-bold">Geographic hotspots</h2>
              <Card className="border-border bg-card p-5">
                {stats.hotspots.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No mapped locations yet.</p>
                ) : (
                  <ul className="space-y-3">
                    {stats.hotspots.map((h) => (
                      <li key={h.label} className="space-y-1">
                        <div className="flex items-center justify-between gap-3 text-xs">
                          <span className="flex min-w-0 items-center gap-1.5 font-medium">
                            <MapPin className="size-3 shrink-0 text-primary" />
                            <span className="truncate">{h.label}</span>
                          </span>
                          <span className="text-muted-foreground">{h.count}</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-secondary">
                          <div
                            className="h-full rounded-full bg-amber-500"
                            style={{ width: `${(h.count / maxHotspot) * 100}%` }}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
          </section>

          {/* Department performance */}
          <section className="space-y-3">
            <h2 className="font-display text-lg font-bold">Department performance</h2>
            <Card className="overflow-hidden border-border bg-card">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-secondary/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Department</th>
                      <th className="px-4 py-3 font-semibold">Total</th>
                      <th className="px-4 py-3 font-semibold">Open</th>
                      <th className="px-4 py-3 font-semibold">Median days</th>
                      <th className="px-4 py-3 font-semibold">Closed</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.byDepartment.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">
                          No department activity yet.
                        </td>
                      </tr>
                    ) : (
                      stats.byDepartment.map((d) => (
                        <tr key={d.name} className="border-t border-border">
                          <td className="px-4 py-3 font-medium">{d.name}</td>
                          <td className="px-4 py-3">{d.total}</td>
                          <td className="px-4 py-3">{d.open}</td>
                          <td className="px-4 py-3">{d.medianDays ? d.medianDays.toFixed(1) : "—"}</td>
                          <td className="px-4 py-3">{d.rate}%</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
            <p className="text-xs text-muted-foreground">
              Figures are computed live from every complaint on record. Helpline {authority.helpline}.
            </p>
          </section>
        </div>
      )}
    </PageShell>
  );
}

import { useState, useRef } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { PageShell } from "@/components/page-shell";
import { authority, categories, departments, type CategorySlug } from "@/config/authority";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { createNewIssue, addVoiceSupport } from "@/lib/services/issue-service";
import type { IssueSeverity } from "@/integrations/supabase/types";
import { toast } from "sonner";
import {
  Upload,
  MapPin,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  ThumbsUp,
  ArrowRight,
  TriangleAlert,
  Lightbulb,
  Trash2,
  Droplets,
  Waves,
  Zap,
  Fence,
  CircleHelp,
  LocateFixed,
} from "lucide-react";

export const Route = createFileRoute("/report")({
  head: () => ({
    meta: [
      { title: `Report a civic issue — ${authority.productName}` },
      {
        name: "description",
        content: `Report a pothole, streetlight, garbage or water problem in ${authority.city} in under a minute and get a tracking ID instantly.`,
      },
    ],
  }),
  component: ReportPage,
});

const ICON_MAP: Record<string, React.ReactNode> = {
  TriangleAlert: <TriangleAlert className="size-5" />,
  Lightbulb: <Lightbulb className="size-5" />,
  Trash2: <Trash2 className="size-5" />,
  Droplets: <Droplets className="size-5" />,
  Waves: <Waves className="size-5" />,
  Zap: <Zap className="size-5" />,
  Fence: <Fence className="size-5" />,
  CircleHelp: <CircleHelp className="size-5" />,
};

export function ReportPage() {
  const navigate = useNavigate();

  const [selectedCategory, setSelectedCategory] = useState<CategorySlug>("pothole");
  const [severity, setSeverity] = useState<IssueSeverity>("medium");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("Swargate Junction, Tilak Road, Pune");
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({ lat: 18.5018, lng: 73.8636 });
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [isAiAnalyzing, setIsAiAnalyzing] = useState(false);
  const [submittedIssue, setSubmittedIssue] = useState<{ trackingId: string; id: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Mock nearby duplicates
  const [showDuplicateBanner, setShowDuplicateBanner] = useState(true);
  const [nearbySupported, setNearbySupported] = useState(false);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    setPhotoUrl(previewUrl);

    // Simulate smart AI photo triage
    setIsAiAnalyzing(true);
    toast.info("Analyzing photo with Smart AI Triage...");

    setTimeout(() => {
      setIsAiAnalyzing(false);
      if (file.name.toLowerCase().includes("wire") || file.name.toLowerCase().includes("light")) {
        setSelectedCategory("live_wire");
        setSeverity("urgent");
        toast.success("AI Triage: Detected exposed wire hazard. Auto-set severity to URGENT.");
      } else if (file.name.toLowerCase().includes("waste") || file.name.toLowerCase().includes("garbage")) {
        setSelectedCategory("garbage");
        setSeverity("high");
        toast.success("AI Triage: Detected Sanitation issue. Auto-assigned to Waste Dept.");
      } else {
        setSeverity("high");
        toast.success("AI Triage: Photo verified. Severity auto-adjusted to HIGH.");
      }
    }, 1200);
  };

  const handleLocateMe = () => {
    if ("geolocation" in navigator) {
      toast.info("Fetching GPS coordinates...");
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setAddress(`${authority.city} (Lat: ${pos.coords.latitude.toFixed(4)}, Lng: ${pos.coords.longitude.toFixed(4)})`);
          toast.success("GPS location attached!");
        },
        () => {
          toast.warning("Could not fetch GPS. Using default Pune coordinates.");
        }
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Please enter a short headline for the issue");
      return;
    }

    setIsSubmitting(true);
    const selectedCatObj = categories.find((c) => c.slug === selectedCategory);
    const deptId = selectedCatObj?.department || "roads";

    try {
      const issue = await createNewIssue({
        category: selectedCategory,
        severity,
        title,
        description: description || "No detailed description provided.",
        photo_url: photoUrl,
        latitude: coords.lat,
        longitude: coords.lng,
        address,
        department_id: deptId,
      });

      setSubmittedIssue({ trackingId: issue.tracking_id, id: issue.id });
      toast.success(`Complaint registered! Tracking ID: ${issue.tracking_id}`);
    } catch (err) {
      toast.error("Failed to submit issue. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedIssue) {
    return (
      <PageShell
        eyebrow="Submission Successful"
        title="Your report is live on the system"
        lede="You can watch it move step-by-step in real time."
      >
        <Card className="mx-auto max-w-2xl border-primary/20 bg-card p-6 shadow-lift">
          <div className="flex flex-col items-center text-center">
            <div className="grid size-14 place-items-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="size-8" />
            </div>

            <span className="mt-4 font-mono text-xs uppercase tracking-widest text-muted-foreground">
              Official Tracking ID
            </span>
            <div className="mt-1 font-mono text-3xl font-bold tracking-wider text-primary">
              {submittedIssue.trackingId}
            </div>

            <p className="mt-4 text-sm text-muted-foreground">
              Your report has been routed to the{" "}
              <strong className="text-foreground">
                {departments.find((d) => d.slug === categories.find((c) => c.slug === selectedCategory)?.department)?.name}
              </strong>{" "}
              department. SLA resolution target is {authority.slaDays} working days.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg" className="gap-2">
                <Link to="/track" search={{ id: submittedIssue.trackingId }}>
                  Track complaint live <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" onClick={() => setSubmittedIssue(null)}>
                File another report
              </Button>
            </div>
          </div>
        </Card>
      </PageShell>
    );
  }

  return (
    <PageShell
      eyebrow="Citizens"
      title="Report a municipal issue"
      lede="Pick a category, confirm location, attach a photo. Under a minute, start to finish."
    >
      <div className="mx-auto max-w-3xl space-y-8">
        {/* Nearby Duplicate Detection Banner */}
        {showDuplicateBanner && (
          <Card className="border-amber-500/30 bg-amber-500/5 p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 size-5 text-amber-600 dark:text-amber-400 shrink-0" />
                <div>
                  <h4 className="font-display text-sm font-semibold text-foreground">
                    1 nearby report detected within 250 meters
                  </h4>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    "Dangerous deep pothole near Swargate Flyover junction" (CP-7K3QD2) · Status: In Progress
                  </p>
                </div>
              </div>
              <Button
                variant={nearbySupported ? "secondary" : "outline"}
                size="sm"
                className="shrink-0 gap-1.5"
                onClick={() => {
                  setNearbySupported(true);
                  addVoiceSupport("demo-1");
                  toast.success("Added your voice! This issue now has 15 total citizen upvotes.");
                }}
              >
                <ThumbsUp className="size-3.5" />
                {nearbySupported ? "Supported!" : "Add my voice"}
              </Button>
            </div>
          </Card>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Category Picker */}
          <div className="space-y-3">
            <Label className="font-display text-base font-semibold">1. Select Issue Category</Label>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {categories.map((cat) => {
                const isSelected = selectedCategory === cat.slug;
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => setSelectedCategory(cat.slug)}
                    className={`flex flex-col items-center justify-center rounded-lg border p-3 text-center transition-all ${
                      isSelected
                        ? "border-primary bg-primary/10 text-primary ring-2 ring-primary/20"
                        : "border-border bg-card text-muted-foreground hover:border-primary/50 hover:bg-secondary"
                    }`}
                  >
                    <div className="mb-1.5">{ICON_MAP[cat.icon] || <CircleHelp className="size-5" />}</div>
                    <span className="text-xs font-medium leading-tight">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Photo Upload & AI Triage */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="font-display text-base font-semibold">2. Photo Proof</Label>
              {isAiAnalyzing && (
                <Badge variant="secondary" className="gap-1.5 text-xs text-primary animate-pulse">
                  <Sparkles className="size-3" /> AI Triage Analyzing...
                </Badge>
              )}
            </div>

            <div
              onClick={() => fileInputRef.current?.click()}
              className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-card p-6 text-center transition-colors hover:border-primary/60 hover:bg-secondary/50"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoUpload}
              />

              {photoUrl ? (
                <div className="relative w-full max-w-xs overflow-hidden rounded-lg border border-border">
                  <img src={photoUrl} alt="Complaint preview" className="h-40 w-full object-cover" />
                  <div className="absolute bottom-2 right-2 rounded bg-background/80 px-2 py-1 text-[10px] font-medium backdrop-blur">
                    Change photo
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <div className="grid size-12 place-items-center rounded-full bg-secondary text-primary">
                    <Upload className="size-6" />
                  </div>
                  <span className="mt-2 text-sm font-medium">Click to upload photo</span>
                  <span className="mt-0.5 text-xs text-muted-foreground">
                    Auto-analyzes severity & category from image
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Location & GPS */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="font-display text-base font-semibold">3. Location in {authority.city}</Label>
              <Button type="button" variant="outline" size="sm" onClick={handleLocateMe} className="gap-1.5">
                <LocateFixed className="size-3.5" /> Use my GPS
              </Button>
            </div>

            <div className="relative">
              <MapPin className="absolute left-3 top-3 size-4 text-muted-foreground" />
              <Input
                className="pl-9"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street address or landmark..."
              />
            </div>
          </div>

          {/* Title & Description */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="issue-title" className="font-display text-base font-semibold">
                4. One-line Headline
              </Label>
              <Input
                id="issue-title"
                placeholder="e.g. Deep pothole near Bus Stop #3 causing traffic slowdown"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="issue-desc" className="font-display text-sm font-medium">
                Additional context (optional)
              </Label>
              <Textarea
                id="issue-desc"
                rows={3}
                placeholder="Any specific landmark, risk to pedestrians, or time of day details..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          {/* Severity & Submit */}
          <div className="flex flex-col items-center justify-between gap-4 pt-4 border-t border-border sm:flex-row">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground">Severity Level:</span>
              {(["low", "medium", "high", "urgent"] as IssueSeverity[]).map((sev) => (
                <button
                  key={sev}
                  type="button"
                  onClick={() => setSeverity(sev)}
                  className={`rounded px-2.5 py-1 text-xs font-semibold capitalize transition-colors ${
                    severity === sev
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>

            <Button type="submit" size="lg" disabled={isSubmitting} className="w-full sm:w-auto">
              {isSubmitting ? "Generating Tracking ID..." : "Submit Complaint"}
            </Button>
          </div>
        </form>
      </div>
    </PageShell>
  );
}

import { supabase } from "@/integrations/supabase/client";
import { generateTrackingId, computeEventHash } from "@/lib/tracking-id";
import type { IssueSeverity, IssueStatus } from "@/lib/lifecycle";

// The generated Database types are empty until the CivicPulse migration is applied to
// the linked backend, so table access is untyped here on purpose.
const db = supabase as any;

export interface IssueItem {
  id: string;
  tracking_id: string;
  category: string;
  severity: IssueSeverity;
  status: IssueStatus;
  title: string;
  description: string;
  photo_url?: string | null;
  latitude: number;
  longitude: number;
  address?: string | null;
  department_id?: string | null;
  reporter_id?: string | null;
  reporter_phone?: string | null;
  support_count: number;
  created_at: string;
  updated_at: string;
  resolved_at?: string | null;
  proof_photo_url?: string | null;
  resolution_notes?: string | null;
  reopen_reason?: string | null;
}

export interface IssueEventItem {
  id: string;
  issue_id: string;
  previous_status?: IssueStatus | null;
  new_status: IssueStatus;
  actor_id?: string | null;
  actor_name?: string | null;
  comment?: string | null;
  prev_hash?: string | null;
  event_hash: string;
  created_at: string;
}

// Initial mock seed data for Pune demo
const INITIAL_MOCK_ISSUES: IssueItem[] = [
  {
    id: "demo-1",
    tracking_id: "CP-7K3QD2",
    category: "pothole",
    severity: "urgent",
    status: "in_progress",
    title: "Dangerous deep pothole near Swargate Flyover junction",
    description: "Vehicle suspension damage risk. Multiple two-wheelers skidded last night during heavy rain.",
    photo_url: "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80",
    latitude: 18.5018,
    longitude: 73.8636,
    address: "Swargate Junction, Tilak Road, Pune",
    department_id: "roads",
    support_count: 14,
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: "demo-2",
    tracking_id: "CP-9M4XA1",
    category: "streetlight",
    severity: "medium",
    status: "reported",
    title: "Broken streetlight pole #14 outside FC Road Metro station",
    description: "Entire stretch dark at night. Safety hazard for pedestrians and late night commuters.",
    photo_url: "https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&w=800&q=80",
    latitude: 18.5204,
    longitude: 73.8417,
    address: "Fergusson College Road, Shivajinagar, Pune",
    department_id: "lighting",
    support_count: 8,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: "demo-3",
    tracking_id: "CP-3B8PL9",
    category: "garbage",
    severity: "high",
    status: "resolved",
    title: "Overflowing garbage bin & dumped plastic bags near Koregaon Park Lane 6",
    description: "Stagnant waste attracting stray animals and spreading odor.",
    photo_url: "https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80",
    latitude: 18.5362,
    longitude: 73.894,
    address: "Lane 6, Koregaon Park, Pune",
    department_id: "sanitation",
    support_count: 22,
    created_at: new Date(Date.now() - 86400000 * 6).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 1).toISOString(),
    resolved_at: new Date(Date.now() - 86400000 * 1).toISOString(),
    proof_photo_url: "https://images.unsplash.com/photo-1611284446314-60a55ac7deab?auto=format&fit=crop&w=800&q=80",
    resolution_notes: "Sanitation crew cleared 1.2 tons of dumped material and placed new covered bin.",
  },
];

const LOCAL_STORAGE_KEY = "civicpulse_issues_data";
const LOCAL_STORAGE_EVENTS_KEY = "civicpulse_events_data";

function getLocalIssues(): IssueItem[] {
  if (typeof window === "undefined") return INITIAL_MOCK_ISSUES;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_MOCK_ISSUES));
      return INITIAL_MOCK_ISSUES;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_MOCK_ISSUES;
  }
}

function saveLocalIssues(issues: IssueItem[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(issues));
  } catch (err) {
    console.error("Failed to save issues to localStorage", err);
  }
}

export async function fetchAllIssues(): Promise<IssueItem[]> {
  try {
    const { data, error } = await db
      .from("issues")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data && data.length > 0) {
      return data as IssueItem[];
    }
  } catch {
    // Fall back to local storage
  }

  return getLocalIssues();
}

export async function fetchIssueByTrackingId(trackingId: string): Promise<IssueItem | null> {
  const formattedId = trackingId.trim().toUpperCase();

  try {
    const { data, error } = await db
      .from("issues")
      .select("*")
      .eq("tracking_id", formattedId)
      .maybeSingle();

    if (!error && data) {
      return data as IssueItem;
    }
  } catch {
    // Fall back to local
  }

  const issues = getLocalIssues();
  return issues.find(i => i.tracking_id.toUpperCase() === formattedId) || null;
}

export async function createNewIssue(payload: {
  category: string;
  severity: IssueSeverity;
  title: string;
  description: string;
  photo_url?: string | null;
  latitude: number;
  longitude: number;
  address?: string | null;
  department_id?: string | null;
  reporter_phone?: string | null;
}): Promise<IssueItem> {
  const trackingId = generateTrackingId();
  const now = new Date().toISOString();

  const newIssue: IssueItem = {
    id: `issue-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    tracking_id: trackingId,
    category: payload.category,
    severity: payload.severity,
    status: "reported",
    title: payload.title,
    description: payload.description,
    photo_url: payload.photo_url || null,
    latitude: payload.latitude,
    longitude: payload.longitude,
    address: payload.address || "Pune City",
    department_id: payload.department_id || "roads",
    reporter_phone: payload.reporter_phone || null,
    support_count: 1,
    created_at: now,
    updated_at: now,
  };

  // Create initial audit event hash
  const genesisHash = await computeEventHash(newIssue.id, "reported", null, now);

  try {
    const { data, error } = await db
      .from("issues")
      .insert([
        {
          tracking_id: newIssue.tracking_id,
          category: newIssue.category,
          severity: newIssue.severity,
          status: newIssue.status,
          title: newIssue.title,
          description: newIssue.description,
          photo_url: newIssue.photo_url,
          latitude: newIssue.latitude,
          longitude: newIssue.longitude,
          address: newIssue.address,
          department_id: newIssue.department_id,
          reporter_phone: newIssue.reporter_phone,
          support_count: 1,
        },
      ])
      .select()
      .single();

    if (!error && data) {
      await db.from("issue_events").insert([
        {
          issue_id: data.id,
          previous_status: null,
          new_status: "reported",
          comment: "Initial citizen complaint filed",
          prev_hash: "GENESIS",
          event_hash: genesisHash,
        },
      ]);
      return data as IssueItem;
    }
  } catch {
    // Fall back to local
  }

  const localList = getLocalIssues();
  localList.unshift(newIssue);
  saveLocalIssues(localList);

  return newIssue;
}

export async function addVoiceSupport(issueId: string): Promise<number> {
  try {
    const { data, error } = await db.rpc("increment_support", { issue_id_param: issueId });
    if (!error && typeof data === "number") return data;
  } catch {
    // Fallback
  }

  const issues = getLocalIssues();
  const issue = issues.find(i => i.id === issueId);
  if (issue) {
    issue.support_count += 1;
    saveLocalIssues(issues);
    return issue.support_count;
  }
  return 1;
}

export async function updateIssueStatus(
  issueId: string,
  newStatus: IssueStatus,
  notes?: string,
  proofPhotoUrl?: string
): Promise<IssueItem | null> {
  const now = new Date().toISOString();

  try {
    const updateObj: Record<string, any> = {
      status: newStatus,
      updated_at: now,
    };
    if (newStatus === "resolved") {
      updateObj["resolved_at"] = now;
      if (notes) updateObj["resolution_notes"] = notes;
      if (proofPhotoUrl) updateObj["proof_photo_url"] = proofPhotoUrl;
    } else if (newStatus === "reopened") {
      if (notes) updateObj["reopen_reason"] = notes;
    }

    const { data, error } = await db
      .from("issues")
      .update(updateObj)
      .eq("id", issueId)
      .select()
      .single();

    if (!error && data) {
      const eventHash = await computeEventHash(issueId, newStatus, null, now);
      await db.from("issue_events").insert([
        {
          issue_id: issueId,
          previous_status: data.status,
          new_status: newStatus,
          comment: notes || `Status updated to ${newStatus}`,
          event_hash: eventHash,
        },
      ]);
      return data as IssueItem;
    }
  } catch {
    // Local fallback
  }

  const issues = getLocalIssues();
  const issue = issues.find(i => i.id === issueId);
  if (issue) {
    issue.status = newStatus;
    issue.updated_at = now;
    if (newStatus === "resolved") {
      issue.resolved_at = now;
      if (notes) issue.resolution_notes = notes;
      if (proofPhotoUrl) issue.proof_photo_url = proofPhotoUrl;
    } else if (newStatus === "reopened") {
      if (notes) issue.reopen_reason = notes;
    }
    saveLocalIssues(issues);
    return issue;
  }

  return null;
}

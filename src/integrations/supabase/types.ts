export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type AppRole = 'citizen' | 'official' | 'admin';
export type IssueStatus = 'reported' | 'assigned' | 'in_progress' | 'resolved' | 'confirmed' | 'reopened';
export type IssueSeverity = 'low' | 'medium' | 'high' | 'urgent';

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string | null
          avatar_url: string | null
          phone: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name?: string | null
          avatar_url?: string | null
          phone?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          full_name?: string | null
          avatar_url?: string | null
          phone?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      departments: {
        Row: {
          id: string
          name: string
          code: string
          contact_email: string | null
          created_at: string
        }
        Insert: {
          id: string
          name: string
          code: string
          contact_email?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          code?: string
          contact_email?: string | null
          created_at?: string
        }
      }
      user_roles: {
        Row: {
          id: string
          user_id: string
          role: AppRole
          department_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          role?: AppRole
          department_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          role?: AppRole
          department_id?: string | null
          created_at?: string
        }
      }
      issues: {
        Row: {
          id: string
          tracking_id: string
          category: string
          severity: IssueSeverity
          status: IssueStatus
          title: string
          description: string
          photo_url: string | null
          latitude: number
          longitude: number
          address: string | null
          department_id: string | null
          reporter_id: string | null
          reporter_phone: string | null
          support_count: number
          created_at: string
          updated_at: string
          resolved_at: string | null
          proof_photo_url: string | null
          resolution_notes: string | null
          reopen_reason: string | null
        }
        Insert: {
          id?: string
          tracking_id: string
          category: string
          severity?: IssueSeverity
          status?: IssueStatus
          title: string
          description: string
          photo_url?: string | null
          latitude: number
          longitude: number
          address?: string | null
          department_id?: string | null
          reporter_id?: string | null
          reporter_phone?: string | null
          support_count?: number
          created_at?: string
          updated_at?: string
          resolved_at?: string | null
          proof_photo_url?: string | null
          resolution_notes?: string | null
          reopen_reason?: string | null
        }
        Update: {
          id?: string
          tracking_id?: string
          category?: string
          severity?: IssueSeverity
          status?: IssueStatus
          title?: string
          description?: string
          photo_url?: string | null
          latitude?: number
          longitude?: number
          address?: string | null
          department_id?: string | null
          reporter_id?: string | null
          reporter_phone?: string | null
          support_count?: number
          created_at?: string
          updated_at?: string
          resolved_at?: string | null
          proof_photo_url?: string | null
          resolution_notes?: string | null
          reopen_reason?: string | null
        }
      }
      issue_events: {
        Row: {
          id: string
          issue_id: string
          previous_status: IssueStatus | null
          new_status: IssueStatus
          actor_id: string | null
          actor_name: string | null
          comment: string | null
          prev_hash: string | null
          event_hash: string
          created_at: string
        }
        Insert: {
          id?: string
          issue_id: string
          previous_status?: IssueStatus | null
          new_status: IssueStatus
          actor_id?: string | null
          actor_name?: string | null
          comment?: string | null
          prev_hash?: string | null
          event_hash: string
          created_at?: string
        }
        Update: {
          id?: string
          issue_id?: string
          previous_status?: IssueStatus | null
          new_status?: IssueStatus
          actor_id?: string | null
          actor_name?: string | null
          comment?: string | null
          prev_hash?: string | null
          event_hash?: string
          created_at?: string
        }
      }
      issue_supporters: {
        Row: {
          id: string
          issue_id: string
          user_id: string | null
          device_fingerprint: string | null
          created_at: string
        }
        Insert: {
          id?: string
          issue_id: string
          user_id?: string | null
          device_fingerprint?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          issue_id?: string
          user_id?: string | null
          device_fingerprint?: string | null
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      app_role: AppRole
      issue_status: IssueStatus
      issue_severity: IssueSeverity
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">
type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

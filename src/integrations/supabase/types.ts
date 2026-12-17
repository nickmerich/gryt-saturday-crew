export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      cap_waitlist: {
        Row: {
          created_at: string
          email: string
          id: string
          product: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          product?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          product?: string
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      event_rsvps: {
        Row: {
          badge_status: string
          company: string | null
          created_at: string
          email: string
          event_slug: string
          full_name: string
          group_choice: string
          id: string
          is_test: boolean
          marketing_opt_in: boolean
          marketing_opt_in_at: string | null
          role: string | null
          share_consent: boolean
          share_consent_at: string | null
          share_consent_version: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          badge_status: string
          company?: string | null
          created_at?: string
          email: string
          event_slug: string
          full_name: string
          group_choice: string
          id?: string
          is_test?: boolean
          marketing_opt_in?: boolean
          marketing_opt_in_at?: string | null
          role?: string | null
          share_consent?: boolean
          share_consent_at?: string | null
          share_consent_version?: string | null
          updated_at?: string
        }
        Update: {
          badge_status?: string
          company?: string | null
          created_at?: string
          email?: string
          event_slug?: string
          full_name?: string
          group_choice?: string
          id?: string
          is_test?: boolean
          marketing_opt_in?: boolean
          marketing_opt_in_at?: string | null
          role?: string | null
          share_consent?: boolean
          share_consent_at?: string | null
          share_consent_version?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      gryt_partner_packages: {
        Row: {
          active: boolean
          amount_cents: number
          created_at: string
          description: string
          environment: string
          id: string
          name: string
          partner_name: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          amount_cents: number
          created_at?: string
          description?: string
          environment?: string
          id?: string
          name: string
          partner_name: string
          token_hash: string
        }
        Update: {
          active?: boolean
          amount_cents?: number
          created_at?: string
          description?: string
          environment?: string
          id?: string
          name?: string
          partner_name?: string
          token_hash?: string
        }
        Relationships: []
      }
      gryt_payment_orders: {
        Row: {
          amount_cents: number
          attendee_name: string
          created_at: string
          email: string
          environment: string
          expires_at: string
          fulfillment: string
          id: string
          item: string
          item_id: string | null
          monthly: boolean
          quantity: number
          return_path: string
          status: string
          stripe_customer_id: string | null
          stripe_session_id: string | null
          stripe_subscription_id: string | null
          type: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          attendee_name?: string
          created_at?: string
          email: string
          environment?: string
          expires_at?: string
          fulfillment?: string
          id?: string
          item: string
          item_id?: string | null
          monthly?: boolean
          quantity?: number
          return_path: string
          status?: string
          stripe_customer_id?: string | null
          stripe_session_id?: string | null
          stripe_subscription_id?: string | null
          type: string
        }
        Update: {
          amount_cents?: number
          attendee_name?: string
          created_at?: string
          email?: string
          environment?: string
          expires_at?: string
          fulfillment?: string
          id?: string
          item?: string
          item_id?: string | null
          monthly?: boolean
          quantity?: number
          return_path?: string
          status?: string
          stripe_customer_id?: string | null
          stripe_session_id?: string | null
          stripe_subscription_id?: string | null
          type?: string
        }
        Relationships: []
      }
      gryt_payment_products: {
        Row: {
          active: boolean
          amount_cents: number
          created_at: string
          description: string
          edition_size: number | null
          environment: string
          id: string
          name: string
          shipping_cents: number
          sku: string
          units_for_sale: number | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          amount_cents: number
          created_at?: string
          description?: string
          edition_size?: number | null
          environment?: string
          id?: string
          name: string
          shipping_cents?: number
          sku: string
          units_for_sale?: number | null
        }
        Update: {
          active?: boolean
          amount_cents?: number
          created_at?: string
          description?: string
          edition_size?: number | null
          environment?: string
          id?: string
          name?: string
          shipping_cents?: number
          sku?: string
          units_for_sale?: number | null
        }
        Relationships: []
      }
      gryt_ticket_events: {
        Row: {
          active: boolean
          amount_cents: number
          capacity: number
          created_at: string
          environment: string
          event_date: string
          id: string
          location: string
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          amount_cents: number
          capacity: number
          created_at?: string
          environment?: string
          event_date: string
          id?: string
          location: string
          name: string
          slug: string
        }
        Update: {
          active?: boolean
          amount_cents?: number
          capacity?: number
          created_at?: string
          environment?: string
          event_date?: string
          id?: string
          location?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      partner_inquiries: {
        Row: {
          city: string
          created_at: string
          email: string
          id: string
          involvement: string
          ip_hash: string | null
          message: string | null
          name: string
          organization: string | null
          source: string
          status: string
        }
        ComputedFields: never
        Insert: {
          city?: string
          created_at?: string
          email: string
          id?: string
          involvement: string
          ip_hash?: string | null
          message?: string | null
          name: string
          organization?: string | null
          source?: string
          status?: string
        }
        Update: {
          city?: string
          created_at?: string
          email?: string
          id?: string
          involvement?: string
          ip_hash?: string | null
          message?: string | null
          name?: string
          organization?: string | null
          source?: string
          status?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          email: string
          environment: string
          id: string
          item: string
          order_id: string | null
          status: string
          stripe_event_id: string
          stripe_invoice_id: string | null
          stripe_payment_intent_id: string | null
          stripe_session_id: string | null
          type: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          email: string
          environment?: string
          id?: string
          item: string
          order_id?: string | null
          status: string
          stripe_event_id: string
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          type: string
        }
        Update: {
          amount?: number
          created_at?: string
          email?: string
          environment?: string
          id?: string
          item?: string
          order_id?: string | null
          status?: string
          stripe_event_id?: string
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "gryt_payment_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      recommendations: {
        Row: {
          category: string
          created_at: string
          id: string
          ip_hash: string | null
          message: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          id?: string
          ip_hash?: string | null
          message: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          ip_hash?: string | null
          message?: string
        }
        Relationships: []
      }
      rsvps: {
        Row: {
          contact: string
          created_at: string
          event_id: string | null
          event_label: string | null
          first_timer: boolean
          hero_variant: string | null
          id: string
          ip_hash: string | null
          name: string
          notion_attendance_page_id: string | null
          notion_last_error: string | null
          notion_member_page_id: string | null
          notion_synced: boolean
          notion_synced_at: string | null
          pace: string | null
          party_size: number
          song: string | null
          song_credit_ok: boolean
          source: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          contact: string
          created_at?: string
          event_id?: string | null
          event_label?: string | null
          first_timer?: boolean
          hero_variant?: string | null
          id?: string
          ip_hash?: string | null
          name: string
          notion_attendance_page_id?: string | null
          notion_last_error?: string | null
          notion_member_page_id?: string | null
          notion_synced?: boolean
          notion_synced_at?: string | null
          pace?: string | null
          party_size?: number
          song?: string | null
          song_credit_ok?: boolean
          source?: string | null
          user_agent?: string | null
        }
        Update: {
          contact?: string
          created_at?: string
          event_id?: string | null
          event_label?: string | null
          first_timer?: boolean
          hero_variant?: string | null
          id?: string
          ip_hash?: string | null
          name?: string
          notion_attendance_page_id?: string | null
          notion_last_error?: string | null
          notion_member_page_id?: string | null
          notion_synced?: boolean
          notion_synced_at?: string | null
          pace?: string | null
          party_size?: number
          song?: string | null
          song_credit_ok?: boolean
          source?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      run_checkin_audit: {
        Row: {
          action: string
          actor: string
          checkin_id: string | null
          created_at: string
          detail: Json | null
          event_id: string
          id: string
          person_key: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor: string
          checkin_id?: string | null
          created_at?: string
          detail?: Json | null
          event_id: string
          id?: string
          person_key: string
        }
        Update: {
          action?: string
          actor?: string
          checkin_id?: string | null
          created_at?: string
          detail?: Json | null
          event_id?: string
          id?: string
          person_key?: string
        }
        Relationships: []
      }
      run_checkins: {
        Row: {
          brought_by: string | null
          checked_in_at: string
          checked_in_by: string
          contact: string | null
          event_date: string
          event_id: string
          first_timer: boolean | null
          id: string
          name: string
          note: string | null
          person_key: string
          source: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brought_by?: string | null
          checked_in_at?: string
          checked_in_by: string
          contact?: string | null
          event_date: string
          event_id: string
          first_timer?: boolean | null
          id?: string
          name: string
          note?: string | null
          person_key: string
          source?: string
          status?: string
          updated_at?: string
        }
        Update: {
          brought_by?: string | null
          checked_in_at?: string
          checked_in_by?: string
          contact?: string | null
          event_date?: string
          event_id?: string
          first_timer?: boolean | null
          id?: string
          name?: string
          note?: string | null
          person_key?: string
          source?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      run_headcounts: {
        Row: {
          event_date: string
          event_id: string
          headcount: number
          updated_at: string
          updated_by: string
        }
        ComputedFields: never
        Insert: {
          event_date: string
          event_id: string
          headcount: number
          updated_at?: string
          updated_by: string
        }
        Update: {
          event_date?: string
          event_id?: string
          headcount?: number
          updated_at?: string
          updated_by?: string
        }
        Relationships: []
      }
      runner_reviews: {
        Row: {
          body: string
          consent_at: string
          consent_version: string
          created_at: string
          email: string | null
          first_name: string
          id: string
          rating: number
          reviewed_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          body: string
          consent_at: string
          consent_version?: string
          created_at?: string
          email?: string | null
          first_name: string
          id?: string
          rating: number
          reviewed_at?: string | null
          status?: string
        }
        Update: {
          body?: string
          consent_at?: string
          consent_version?: string
          created_at?: string
          email?: string | null
          first_name?: string
          id?: string
          rating?: number
          reviewed_at?: string | null
          status?: string
        }
        Relationships: []
      }
      signup_sessions: {
        Row: {
          contact: string | null
          created_at: string
          event_label: string | null
          expires_at: string
          id: string
          name: string | null
          rsvp_id: string | null
          token_hash: string
          updated_at: string
          waiver_id: string | null
          waiver_signed_on: string | null
        }
        ComputedFields: never
        Insert: {
          contact?: string | null
          created_at?: string
          event_label?: string | null
          expires_at?: string
          id?: string
          name?: string | null
          rsvp_id?: string | null
          token_hash: string
          updated_at?: string
          waiver_id?: string | null
          waiver_signed_on?: string | null
        }
        Update: {
          contact?: string | null
          created_at?: string
          event_label?: string | null
          expires_at?: string
          id?: string
          name?: string | null
          rsvp_id?: string | null
          token_hash?: string
          updated_at?: string
          waiver_id?: string | null
          waiver_signed_on?: string | null
        }
        Relationships: []
      }
      site_partners: {
        Row: {
          approved_to_show: boolean
          category: string
          city: string
          created_at: string
          description: string
          featured_on_home: boolean
          id: string
          is_affiliate: boolean
          logo: string
          name: string
          role: string
          slug: string
          sort_order: number
          updated_at: string
          website_url: string
        }
        ComputedFields: never
        Insert: {
          approved_to_show?: boolean
          category: string
          city?: string
          created_at?: string
          description?: string
          featured_on_home?: boolean
          id?: string
          is_affiliate?: boolean
          logo?: string
          name: string
          role: string
          slug: string
          sort_order?: number
          updated_at?: string
          website_url?: string
        }
        Update: {
          approved_to_show?: boolean
          category?: string
          city?: string
          created_at?: string
          description?: string
          featured_on_home?: boolean
          id?: string
          is_affiliate?: boolean
          logo?: string
          name?: string
          role?: string
          slug?: string
          sort_order?: number
          updated_at?: string
          website_url?: string
        }
        Relationships: []
      }
      story_submissions: {
        Row: {
          consent_contact: boolean
          created_at: string
          email: string
          id: string
          ip_hash: string | null
          links: string | null
          location: string | null
          name: string
          story: string
          why_interview: string
        }
        ComputedFields: never
        Insert: {
          consent_contact?: boolean
          created_at?: string
          email: string
          id?: string
          ip_hash?: string | null
          links?: string | null
          location?: string | null
          name: string
          story: string
          why_interview: string
        }
        Update: {
          consent_contact?: boolean
          created_at?: string
          email?: string
          id?: string
          ip_hash?: string | null
          links?: string | null
          location?: string | null
          name?: string
          story?: string
          why_interview?: string
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      waiver_signatures: {
        Row: {
          created_at: string
          date_of_birth: string
          email: string
          emergency_contact_name: string
          emergency_contact_phone: string
          full_name: string
          guardian_name: string | null
          guardian_relationship: string | null
          id: string
          ip_hash: string | null
          is_minor: boolean
          phone: string | null
          season: number
          signature_text: string
          signed_on: string
          user_agent: string | null
          waiver_version: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date_of_birth: string
          email: string
          emergency_contact_name: string
          emergency_contact_phone: string
          full_name: string
          guardian_name?: string | null
          guardian_relationship?: string | null
          id?: string
          ip_hash?: string | null
          is_minor?: boolean
          phone?: string | null
          season?: number
          signature_text: string
          signed_on?: string
          user_agent?: string | null
          waiver_version?: string
        }
        Update: {
          created_at?: string
          date_of_birth?: string
          email?: string
          emergency_contact_name?: string
          emergency_contact_phone?: string
          full_name?: string
          guardian_name?: string | null
          guardian_relationship?: string | null
          id?: string
          ip_hash?: string | null
          is_minor?: boolean
          phone?: string | null
          season?: number
          signature_text?: string
          signed_on?: string
          user_agent?: string | null
          waiver_version?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      gryt_payment_catalog: {
        Args: { event_slug: string; payment_env: string }
        Returns: Json
      }
      gryt_reserve_payment_order: { Args: { payload: Json }; Returns: string }
      gryt_reserve_test_order: { Args: { payload: Json }; Returns: string }
      gryt_test_catalog: { Args: { event_slug?: string }; Returns: Json }
      read_approved_partners: {
        Args: { home_only?: boolean }
        Returns: {
          category: string
          city: string
          description: string
          is_affiliate: boolean
          logo: string
          name: string
          role: string
          sort_order: number
          website_url: string
        }[]
      }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const

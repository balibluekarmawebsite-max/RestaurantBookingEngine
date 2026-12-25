/**
 * Types for the Supabase schema in supabase/migrations/0001_init.sql.
 *
 * Hand-written to match the migration. If you change the schema, regenerate
 * with: `supabase gen types typescript --project-id <id> > src/lib/database.types.ts`
 */
export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export interface Database {
  public: {
    Tables: {
      restaurants: {
        Row: {
          id: string;
          name: string;
          display_name: string;
          cuisine: string;
          location: string;
          tagline: string | null;
          reference_prefix: string;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id: string;
          name: string;
          display_name: string;
          cuisine: string;
          location: string;
          tagline?: string | null;
          reference_prefix: string;
          sort_order?: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["restaurants"]["Insert"]>;
        Relationships: [];
      };
      dining_areas: {
        Row: {
          id: string;
          restaurant_id: string;
          area: string;
          service: string;
          note: string | null;
          capacity: number;
          sort_order: number;
        };
        Insert: {
          id?: string;
          restaurant_id: string;
          area: string;
          service: string;
          note?: string | null;
          capacity?: number;
          sort_order?: number;
        };
        Update: Partial<Database["public"]["Tables"]["dining_areas"]["Insert"]>;
        Relationships: [];
      };
      dining_slots: {
        Row: {
          id: string;
          area_id: string;
          time: string;
          offer: string | null;
          sort_order: number;
        };
        Insert: {
          id?: string;
          area_id: string;
          time: string;
          offer?: string | null;
          sort_order?: number;
        };
        Update: Partial<Database["public"]["Tables"]["dining_slots"]["Insert"]>;
        Relationships: [];
      };
      guests: {
        Row: {
          id: string;
          full_name: string;
          email: string;
          phone: string;
          requests: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          full_name: string;
          email: string;
          phone: string;
          requests?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["guests"]["Insert"]>;
        Relationships: [];
      };
      bookings: {
        Row: {
          id: string;
          reference: string;
          restaurant_id: string;
          area_name: string;
          area_label: string;
          kind: string;
          booking_date: string;
          booking_time: string;
          party_size: number;
          guest_id: string;
          status: "confirmed" | "seated" | "pending" | "cancelled";
          created_at: string;
        };
        Insert: {
          id?: string;
          reference: string;
          restaurant_id: string;
          area_name: string;
          area_label: string;
          kind?: string;
          booking_date: string;
          booking_time: string;
          party_size: number;
          guest_id: string;
          status?: "confirmed" | "seated" | "pending" | "cancelled";
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["bookings"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: {
      get_taken_slots: {
        Args: { p_restaurant: string; p_date: string };
        Returns: { area_name: string; booking_time: string }[];
      };
      create_booking: {
        Args: {
          p_restaurant: string;
          p_prefix: string;
          p_area_name: string;
          p_area_label: string;
          p_kind: string;
          p_date: string;
          p_time: string;
          p_party: number;
          p_full_name: string;
          p_email: string;
          p_phone: string;
          p_requests: string;
        };
        Returns: {
          reference: string;
          booking_id: string;
          booking_date: string;
          booking_time: string;
        }[];
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
}

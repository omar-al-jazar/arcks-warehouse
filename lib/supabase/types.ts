// Hand-written to match supabase/migrations. If the schema changes,
// regenerate with the Supabase CLI instead of editing by hand:
//   npx supabase gen types typescript --local > lib/supabase/types.ts

export type StaffRole = "manager" | "owner";
export type EquipmentCategory = "camera" | "lighting" | "grip";
export type EquipmentStatus = "available" | "checked_out" | "maintenance";
export type OrderStatus = "active" | "completed";
export type BookingStatus = "held" | "confirmed" | "out" | "returned" | "cancelled";
export type BookingFulfilment = "delivery" | "collect";
export type BookingSource = "web" | "staff";

/** One line in an equipment kit's "What arrives" list. */
export type KitContentItem = { label: string; qty: number };
export type GearSpec = { label: string; value: string };

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: { id: string; name: string; role: StaffRole; email: string; created_at: string };
        Insert: { id: string; name: string; role: StaffRole; email: string; created_at?: string };
        Update: Partial<{ id: string; name: string; role: StaffRole; email: string; created_at: string }>;
        Relationships: [];
      };
      equipment: {
        Row: {
          id: number;
          barcode: string;
          name: string;
          category: EquipmentCategory;
          description: string | null;
          status: EquipmentStatus;
          notes: string | null;
          serial_number: string | null;
          image_url: string | null;
          day_rate_sar: number | null;
          public_description: string | null;
          kit_contents: KitContentItem[];
          specs: GearSpec[];
          created_at: string;
        };
        Insert: {
          id?: number;
          barcode: string;
          name: string;
          category?: EquipmentCategory;
          description?: string | null;
          status?: EquipmentStatus;
          notes?: string | null;
          serial_number?: string | null;
          image_url?: string | null;
          day_rate_sar?: number | null;
          public_description?: string | null;
          kit_contents?: KitContentItem[];
          specs?: GearSpec[];
          created_at?: string;
        };
        Update: Partial<{
          id: number;
          barcode: string;
          name: string;
          category: EquipmentCategory;
          description: string | null;
          status: EquipmentStatus;
          notes: string | null;
          serial_number: string | null;
          image_url: string | null;
          day_rate_sar: number | null;
          public_description: string | null;
          kit_contents: KitContentItem[];
          specs: GearSpec[];
          created_at: string;
        }>;
        Relationships: [];
      };
      checkout_orders: {
        Row: {
          id: number;
          project_name: string;
          renter_name: string;
          checked_out_by: string;
          due_date: string;
          checked_out_at: string;
          returned_at: string | null;
          status: OrderStatus;
        };
        Insert: {
          id?: number;
          project_name: string;
          renter_name: string;
          checked_out_by: string;
          due_date: string;
          checked_out_at?: string;
          returned_at?: string | null;
          status?: OrderStatus;
        };
        Update: Partial<{
          id: number;
          project_name: string;
          renter_name: string;
          checked_out_by: string;
          due_date: string;
          checked_out_at: string;
          returned_at: string | null;
          status: OrderStatus;
        }>;
        Relationships: [
          {
            foreignKeyName: "checkout_orders_checked_out_by_fkey";
            columns: ["checked_out_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      checkout_items: {
        Row: {
          id: number;
          order_id: number;
          equipment_id: number;
          checked_out_at: string;
          returned_at: string | null;
          returned_by: string | null;
        };
        Insert: {
          id?: number;
          order_id: number;
          equipment_id: number;
          checked_out_at?: string;
          returned_at?: string | null;
          returned_by?: string | null;
        };
        Update: Partial<{
          id: number;
          order_id: number;
          equipment_id: number;
          checked_out_at: string;
          returned_at: string | null;
          returned_by: string | null;
        }>;
        Relationships: [
          {
            foreignKeyName: "checkout_items_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "checkout_orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "checkout_items_equipment_id_fkey";
            columns: ["equipment_id"];
            isOneToOne: false;
            referencedRelation: "equipment";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "checkout_items_returned_by_fkey";
            columns: ["returned_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      bookings: {
        Row: {
          id: number;
          equipment_id: number;
          start_date: string;
          end_date: string;
          fulfilment: BookingFulfilment;
          status: BookingStatus;
          held_until: string | null;
          customer_name: string;
          customer_phone: string;
          created_at: string;
          day_rate_sar: number | null;
          delivery_fee_sar: number | null;
          delivery_zone_id: number | null;
          vat_sar: number | null;
          total_sar: number | null;
          source: BookingSource;
          order_ref: string;
          note: string | null;
          checkout_order_id: number | null;
        };
        Insert: {
          id?: number;
          equipment_id: number;
          start_date: string;
          end_date: string;
          fulfilment: BookingFulfilment;
          status?: BookingStatus;
          held_until?: string | null;
          customer_name: string;
          customer_phone: string;
          created_at?: string;
          day_rate_sar?: number | null;
          delivery_fee_sar?: number | null;
          delivery_zone_id?: number | null;
          vat_sar?: number | null;
          total_sar?: number | null;
          source?: BookingSource;
          order_ref?: string;
          note?: string | null;
          checkout_order_id?: number | null;
        };
        Update: Partial<{
          id: number;
          equipment_id: number;
          start_date: string;
          end_date: string;
          fulfilment: BookingFulfilment;
          status: BookingStatus;
          held_until: string | null;
          customer_name: string;
          customer_phone: string;
          created_at: string;
          day_rate_sar: number | null;
          delivery_fee_sar: number | null;
          delivery_zone_id: number | null;
          vat_sar: number | null;
          total_sar: number | null;
          source: BookingSource;
          order_ref: string;
          note: string | null;
          checkout_order_id: number | null;
        }>;
        Relationships: [
          {
            foreignKeyName: "bookings_equipment_id_fkey";
            columns: ["equipment_id"];
            isOneToOne: false;
            referencedRelation: "equipment";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bookings_delivery_zone_id_fkey";
            columns: ["delivery_zone_id"];
            isOneToOne: false;
            referencedRelation: "delivery_zones";
            referencedColumns: ["id"];
          },
        ];
      };
      delivery_zones: {
        Row: {
          id: number;
          slug: string;
          name_en: string;
          name_ar: string;
          fee_sar: number | null;
          sort_order: number;
          active: boolean;
        };
        Insert: {
          id?: number;
          slug: string;
          name_en: string;
          name_ar: string;
          fee_sar?: number | null;
          sort_order?: number;
          active?: boolean;
        };
        Update: Partial<{
          id: number;
          slug: string;
          name_en: string;
          name_ar: string;
          fee_sar: number | null;
          sort_order: number;
          active: boolean;
        }>;
        Relationships: [];
      };
      rental_settings: {
        Row: { id: boolean; delivery_fee_sar: number | null; business_whatsapp: string | null };
        Insert: { id?: boolean; delivery_fee_sar?: number | null; business_whatsapp?: string | null };
        Update: Partial<{ id: boolean; delivery_fee_sar: number | null; business_whatsapp: string | null }>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      create_checkout: {
        Args: {
          p_project_name: string;
          p_renter_name: string;
          p_due_date: string;
          p_equipment_ids: number[];
        };
        Returns: number;
      };
      hand_over_booking: {
        Args: { p_order_ref: string };
        Returns: number;
      };
      return_by_barcode: {
        Args: { p_barcode: string };
        Returns: { item_name: string; project_name: string }[];
      };
      is_owner: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      user_has_passkey: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      next_equipment_barcode: {
        Args: { p_category: EquipmentCategory };
        Returns: string;
      };
      equipment_status_counts: {
        Args: Record<string, never>;
        Returns: { category: EquipmentCategory; status: EquipmentStatus; count: number }[];
      };
    };
    Enums: {
      staff_role: StaffRole;
      equipment_category: EquipmentCategory;
      equipment_status: EquipmentStatus;
      order_status: OrderStatus;
      booking_status: BookingStatus;
      booking_fulfilment: BookingFulfilment;
    };
    CompositeTypes: Record<string, never>;
  };
};

export type Equipment = Database["public"]["Tables"]["equipment"]["Row"];

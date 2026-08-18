export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15";
  };
  public: {
    Tables: {
      cakes: {
        Row: {
          created_at: string;
          description: string;
          display_order: number;
          flavours: string[];
          id: string;
          image_key: string;
          is_available: boolean;
          flavour_images: Json;
          name: string;
          price: number;
          product_type: string;
          sizes: string[];
          slug: string;
          tagline: string;
        };
        Insert: {
          created_at?: string;
          description?: string;
          display_order?: number;
          flavours?: string[];
          id?: string;
          image_key?: string;
          is_available?: boolean;
          flavour_images?: Json;
          name: string;
          price?: number;
          product_type?: string;
          sizes?: string[];
          slug: string;
          tagline?: string;
        };
        Update: {
          created_at?: string;
          description?: string;
          display_order?: number;
          flavours?: string[];
          id?: string;
          image_key?: string;
          is_available?: boolean;
          flavour_images?: Json;
          name?: string;
          price?: number;
          product_type?: string;
          sizes?: string[];
          slug?: string;
          tagline?: string;
        };
        Relationships: [];
      };
      site_content: {
        Row: {
          key: string;
          updated_at: string;
          value: Json;
        };
        Insert: {
          key: string;
          updated_at?: string;
          value?: Json;
        };
        Update: {
          key?: string;
          updated_at?: string;
          value?: Json;
        };
        Relationships: [];
      };
      custom_orders: {
        Row: {
          budget: string | null;
          created_at: string;
          customer_name: string;
          delivery_date: string | null;
          details: Json;
          description: string;
          email: string | null;
          id: string;
          occasion: string | null;
          phone: string;
          reference: string;
          status: string;
        };
        Insert: {
          budget?: string | null;
          created_at?: string;
          customer_name: string;
          delivery_date?: string | null;
          details?: Json;
          description: string;
          email?: string | null;
          id?: string;
          occasion?: string | null;
          phone: string;
          reference?: string;
          status?: string;
        };
        Update: {
          budget?: string | null;
          created_at?: string;
          customer_name?: string;
          delivery_date?: string | null;
          details?: Json;
          description?: string;
          email?: string | null;
          id?: string;
          occasion?: string | null;
          phone?: string;
          reference?: string;
          status?: string;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          cake_id: string | null;
          cake_name: string;
          created_at: string;
          flavour: string | null;
          id: string;
          order_id: string;
          quantity: number;
          size: string | null;
          unit_price: number;
        };
        Insert: {
          cake_id?: string | null;
          cake_name: string;
          created_at?: string;
          flavour?: string | null;
          id?: string;
          order_id: string;
          quantity?: number;
          size?: string | null;
          unit_price?: number;
        };
        Update: {
          cake_id?: string | null;
          cake_name?: string;
          created_at?: string;
          flavour?: string | null;
          id?: string;
          order_id?: string;
          quantity?: number;
          size?: string | null;
          unit_price?: number;
        };
        Relationships: [
          {
            foreignKeyName: "order_items_cake_id_fkey";
            columns: ["cake_id"];
            isOneToOne: false;
            referencedRelation: "cakes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
        ];
      };
      orders: {
        Row: {
          created_at: string;
          customer_name: string;
          delivery_date: string;
          email: string | null;
          id: string;
          notes: string | null;
          paid_at: string | null;
          payment_status: string;
          phone: string;
          reference: string;
          status: string;
          stripe_session_id: string | null;
          total: number;
        };
        Insert: {
          created_at?: string;
          customer_name: string;
          delivery_date: string;
          email?: string | null;
          id?: string;
          notes?: string | null;
          paid_at?: string | null;
          payment_status?: string;
          phone: string;
          reference?: string;
          status?: string;
          stripe_session_id?: string | null;
          total?: number;
        };
        Update: {
          created_at?: string;
          customer_name?: string;
          delivery_date?: string;
          email?: string | null;
          id?: string;
          notes?: string | null;
          paid_at?: string | null;
          payment_status?: string;
          phone?: string;
          reference?: string;
          status?: string;
          stripe_session_id?: string | null;
          total?: number;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;

import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * Supabase database typing architecture.
 *
 * This module prepares the type plumbing used by every future feature. The
 * `Database` interface is intentionally EMPTY until the PostgreSQL schema is
 * generated (Phase 16+). When the schema exists, run:
 *
 *   npx supabase gen types typescript --project-id <ref> > supabase/types.ts
 *
 * then copy the generated `Database` type here (or re-export it). All helper
 * types below — `Row`, `Tables`, `TablesInsert`, `TablesUpdate`, `Enums`,
 * `DbResult` — are written generically so they keep working unchanged once
 * `Database` is populated.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

/**
 * Typed database schema.
 *
 * Populated for the tables required by Phase 16 (Products & Categories, and
 * Customers & Debtors) so the typed repositories can query them. The remaining
 * tables will be generated from the PostgreSQL schema in a later phase
 * (`npx supabase gen types`).
 */
export type Database = {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          name: string;
          code: string;
          category_id: string;
          base_unit: string;
          cost_price_base: number;
          selling_price_base: number;
          current_stock_base: number;
          reorder_level_base: number;
          image_url: string | null;
          is_active: boolean;
          brand: string | null;
          description: string | null;
          supplier: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          code: string;
          category_id: string;
          base_unit?: string;
          cost_price_base?: number;
          selling_price_base?: number;
          current_stock_base?: number;
          reorder_level_base?: number;
          image_url?: string | null;
          is_active?: boolean;
          brand?: string | null;
          description?: string | null;
          supplier?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          code?: string;
          category_id?: string;
          base_unit?: string;
          cost_price_base?: number;
          selling_price_base?: number;
          current_stock_base?: number;
          reorder_level_base?: number;
          image_url?: string | null;
          is_active?: boolean;
          brand?: string | null;
          description?: string | null;
          supplier?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'products_category_id_fkey';
            columns: ['category_id'];
            isOneToOne: false;
            referencedRelation: 'categories';
            referencedColumns: ['id'];
          },
        ];
      };
      unit_conversions: {
        Row: {
          id: string;
          product_id: string;
          unit_name: string;
          conversion_factor: number;
          selling_price: number;
          is_default_selling_unit: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          unit_name: string;
          conversion_factor?: number;
          selling_price?: number;
          is_default_selling_unit?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          unit_name?: string;
          conversion_factor?: number;
          selling_price?: number;
          is_default_selling_unit?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'unit_conversions_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
        ];
      };
      customers: {
        Row: {
          id: string;
          name: string;
          phone: string | null;
          address: string | null;
          credit_limit: number;
          current_credit_balance: number;
          is_active: boolean;
          business_name: string | null;
          email: string | null;
          customer_type: Database['public']['Enums']['customer_type'];
          preferred_payment_method: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          phone?: string | null;
          address?: string | null;
          credit_limit?: number;
          current_credit_balance?: number;
          is_active?: boolean;
          business_name?: string | null;
          email?: string | null;
          customer_type?: Database['public']['Enums']['customer_type'];
          preferred_payment_method?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          phone?: string | null;
          address?: string | null;
          credit_limit?: number;
          current_credit_balance?: number;
          is_active?: boolean;
          business_name?: string | null;
          email?: string | null;
          customer_type?: Database['public']['Enums']['customer_type'];
          preferred_payment_method?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      suppliers: {
        Row: {
          id: string;
          company_name: string;
          contact_person: string | null;
          phone: string | null;
          email: string | null;
          address: string | null;
          outstanding_balance: number;
          is_active: boolean;
          categories_supplied: string[] | null;
          payment_terms: Database['public']['Enums']['supplier_payment_terms'];
          bank_name: string | null;
          account_name: string | null;
          account_number: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          company_name: string;
          contact_person?: string | null;
          phone?: string | null;
          email?: string | null;
          address?: string | null;
          outstanding_balance?: number;
          is_active?: boolean;
          categories_supplied?: string[] | null;
          payment_terms?: Database['public']['Enums']['supplier_payment_terms'];
          bank_name?: string | null;
          account_name?: string | null;
          account_number?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          company_name?: string;
          contact_person?: string | null;
          phone?: string | null;
          email?: string | null;
          address?: string | null;
          outstanding_balance?: number;
          is_active?: boolean;
          categories_supplied?: string[] | null;
          payment_terms?: Database['public']['Enums']['supplier_payment_terms'];
          bank_name?: string | null;
          account_name?: string | null;
          account_number?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      purchases: {
        Row: {
          id: string;
          purchase_number: string;
          supplier_id: string;
          total_amount: number;
          amount_paid: number;
          status: Database['public']['Enums']['purchase_status'];
          received_at: string | null;
          notes: string | null;
          created_by_staff_id: string | null;
          order_date: string;
          expected_delivery_date: string | null;
          actual_delivery_date: string | null;
          delivery_status: Database['public']['Enums']['purchase_delivery_status'];
          subtotal: number;
          freight_charge: number;
          tax_amount: number;
          payment_terms: Database['public']['Enums']['supplier_payment_terms'];
          warehouse_location: string | null;
          grn_number: string | null;
          grn_date: string | null;
          received_by_staff_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          purchase_number: string;
          supplier_id: string;
          total_amount?: number;
          amount_paid?: number;
          status?: Database['public']['Enums']['purchase_status'];
          received_at?: string | null;
          notes?: string | null;
          created_by_staff_id?: string | null;
          order_date?: string;
          expected_delivery_date?: string | null;
          actual_delivery_date?: string | null;
          delivery_status?: Database['public']['Enums']['purchase_delivery_status'];
          subtotal?: number;
          freight_charge?: number;
          tax_amount?: number;
          payment_terms?: Database['public']['Enums']['supplier_payment_terms'];
          warehouse_location?: string | null;
          grn_number?: string | null;
          grn_date?: string | null;
          received_by_staff_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          purchase_number?: string;
          supplier_id?: string;
          total_amount?: number;
          amount_paid?: number;
          status?: Database['public']['Enums']['purchase_status'];
          received_at?: string | null;
          notes?: string | null;
          created_by_staff_id?: string | null;
          order_date?: string;
          expected_delivery_date?: string | null;
          actual_delivery_date?: string | null;
          delivery_status?: Database['public']['Enums']['purchase_delivery_status'];
          subtotal?: number;
          freight_charge?: number;
          tax_amount?: number;
          payment_terms?: Database['public']['Enums']['supplier_payment_terms'];
          warehouse_location?: string | null;
          grn_number?: string | null;
          grn_date?: string | null;
          received_by_staff_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'purchases_supplier_id_fkey';
            columns: ['supplier_id'];
            isOneToOne: false;
            referencedRelation: 'suppliers';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'purchases_created_by_staff_id_fkey';
            columns: ['created_by_staff_id'];
            isOneToOne: false;
            referencedRelation: 'staff';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'purchases_received_by_staff_id_fkey';
            columns: ['received_by_staff_id'];
            isOneToOne: false;
            referencedRelation: 'staff';
            referencedColumns: ['id'];
          },
        ];
      };
      purchase_items: {
        Row: {
          id: string;
          purchase_id: string;
          product_id: string;
          unit_name: string;
          quantity: number;
          unit_cost: number;
          subtotal: number;
          quantity_received: number;
          batch_number: string | null;
          expiry_date: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          purchase_id: string;
          product_id: string;
          unit_name?: string;
          quantity: number;
          unit_cost?: number;
          subtotal?: number;
          quantity_received?: number;
          batch_number?: string | null;
          expiry_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          purchase_id?: string;
          product_id?: string;
          unit_name?: string;
          quantity?: number;
          unit_cost?: number;
          subtotal?: number;
          quantity_received?: number;
          batch_number?: string | null;
          expiry_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'purchase_items_purchase_id_fkey';
            columns: ['purchase_id'];
            isOneToOne: false;
            referencedRelation: 'purchases';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'purchase_items_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
        ];
      };
      sales: {
        Row: {
          id: string;
          invoice_number: string;
          customer_id: string | null;
          total_amount: number;
          discount_amount: number;
          net_amount: number;
          amount_paid: number;
          balance_due: number;
          payment_method: Database['public']['Enums']['payment_method'];
          status: Database['public']['Enums']['sale_status'];
          due_date: string | null;
          sold_by_staff_id: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          invoice_number: string;
          customer_id?: string | null;
          total_amount?: number;
          discount_amount?: number;
          net_amount?: number;
          amount_paid?: number;
          balance_due?: number;
          payment_method?: Database['public']['Enums']['payment_method'];
          status?: Database['public']['Enums']['sale_status'];
          due_date?: string | null;
          sold_by_staff_id?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          invoice_number?: string;
          customer_id?: string | null;
          total_amount?: number;
          discount_amount?: number;
          net_amount?: number;
          amount_paid?: number;
          balance_due?: number;
          payment_method?: Database['public']['Enums']['payment_method'];
          status?: Database['public']['Enums']['sale_status'];
          due_date?: string | null;
          sold_by_staff_id?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'sales_customer_id_fkey';
            columns: ['customer_id'];
            isOneToOne: false;
            referencedRelation: 'customers';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'sales_sold_by_staff_id_fkey';
            columns: ['sold_by_staff_id'];
            isOneToOne: false;
            referencedRelation: 'staff';
            referencedColumns: ['id'];
          },
        ];
      };
      sale_items: {
        Row: {
          id: string;
          sale_id: string;
          product_id: string;
          unit_name: string;
          quantity: number;
          unit_price: number;
          subtotal: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          sale_id: string;
          product_id: string;
          unit_name?: string;
          quantity: number;
          unit_price?: number;
          subtotal?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          sale_id?: string;
          product_id?: string;
          unit_name?: string;
          quantity?: number;
          unit_price?: number;
          subtotal?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'sale_items_sale_id_fkey';
            columns: ['sale_id'];
            isOneToOne: false;
            referencedRelation: 'sales';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'sale_items_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
        ];
      };
      inventory_movements: {
        Row: {
          id: string;
          product_id: string;
          type: Database['public']['Enums']['stock_movement_type'];
          quantity_delta_base: number;
          unit_cost_base: number | null;
          reference_type: string | null;
          reference_id: string | null;
          reason_code: Database['public']['Enums']['adjustment_reason'] | null;
          reason: string | null;
          created_by_staff_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          type: Database['public']['Enums']['stock_movement_type'];
          quantity_delta_base: number;
          unit_cost_base?: number | null;
          reference_type?: string | null;
          reference_id?: string | null;
          reason_code?: Database['public']['Enums']['adjustment_reason'] | null;
          reason?: string | null;
          created_by_staff_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          type?: Database['public']['Enums']['stock_movement_type'];
          quantity_delta_base?: number;
          unit_cost_base?: number | null;
          reference_type?: string | null;
          reference_id?: string | null;
          reason_code?: Database['public']['Enums']['adjustment_reason'] | null;
          reason?: string | null;
          created_by_staff_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'inventory_movements_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'inventory_movements_created_by_staff_id_fkey';
            columns: ['created_by_staff_id'];
            isOneToOne: false;
            referencedRelation: 'staff';
            referencedColumns: ['id'];
          },
        ];
      };
      finance: {
        Row: {
          id: string;
          entry_type: Database['public']['Enums']['finance_entry_type'];
          amount: number;
          account_name: string;
          description: string | null;
          transaction_date: string;
          reference_type: string | null;
          reference_id: string | null;
          logged_by_staff_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          entry_type?: Database['public']['Enums']['finance_entry_type'];
          amount: number;
          account_name?: string;
          description?: string | null;
          transaction_date?: string;
          reference_type?: string | null;
          reference_id?: string | null;
          logged_by_staff_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          entry_type?: Database['public']['Enums']['finance_entry_type'];
          amount?: number;
          account_name?: string;
          description?: string | null;
          transaction_date?: string;
          reference_type?: string | null;
          reference_id?: string | null;
          logged_by_staff_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'finance_logged_by_staff_id_fkey';
            columns: ['logged_by_staff_id'];
            isOneToOne: false;
            referencedRelation: 'staff';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {
      // Populated by generated types. Do not hand-edit.
    };
    Functions: {
      // Populated by generated types. Do not hand-edit.
    };
    Enums: {
      // Populated by generated types. Do not hand-edit.
      customer_type: 'WALK_IN' | 'RETAIL' | 'WHOLESALE' | 'CREDIT';
      sale_status: 'COMPLETED' | 'PARTIAL_CREDIT' | 'FULL_CREDIT' | 'CANCELLED';
      payment_method: 'CASH' | 'BANK_TRANSFER' | 'CREDIT' | 'SPLIT';
      purchase_status: 'RECEIVED' | 'PENDING' | 'CANCELLED';
      purchase_delivery_status:
        | 'DRAFT'
        | 'ORDERED'
        | 'AWAITING_DELIVERY'
        | 'PARTIALLY_RECEIVED'
        | 'FULLY_RECEIVED'
        | 'CANCELLED';
      supplier_payment_terms: '14_DAYS_NET' | '30_DAYS_NET' | 'CASH_ON_DELIVERY' | 'ADVANCE_DEPOSIT';
      stock_movement_type:
        | 'PURCHASE_INTAKE'
        | 'SALE'
        | 'ADJUSTMENT'
        | 'DAMAGE_WRITEOFF'
        | 'RETURN';
      finance_entry_type: 'INCOME' | 'EXPENSE' | 'TRANSFER' | 'DEBT_PAYMENT';
      adjustment_reason:
        | 'DAMAGED'
        | 'EXPIRED'
        | 'LEAKED'
        | 'THEFT'
        | 'PERSONAL_USE'
        | 'COUNT_RECONCILIATION';
    };
    CompositeTypes: {
      // Populated by generated types. Do not hand-edit.
    };
  };
};

export type PublicSchema = Database[Extract<keyof Database, 'public'>];

export type Tables<
  PublicTableNameOrOptions extends
    | keyof (PublicSchema['Tables'] & PublicSchema['Views'])
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions['schema']]['Tables'] &
        Database[PublicTableNameOrOptions['schema']]['Views'])
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? (Database[PublicTableNameOrOptions['schema']]['Tables'] &
      Database[PublicTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : PublicTableNameOrOptions extends keyof (PublicSchema['Tables'] & PublicSchema['Views'])
    ? (PublicSchema['Tables'] & PublicSchema['Views'])[PublicTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  PublicTableNameOrOptions extends
    | keyof PublicSchema['Tables']
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions['schema']]['Tables']
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema['Tables']
    ? PublicSchema['Tables'][PublicTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  PublicTableNameOrOptions extends
    | keyof PublicSchema['Tables']
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions['schema']]['Tables']
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema['Tables']
    ? PublicSchema['Tables'][PublicTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  PublicEnumNameOrOptions extends
    | keyof PublicSchema['Enums']
    | { schema: keyof Database },
  EnumName extends PublicEnumNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicEnumNameOrOptions['schema']]['Enums']
    : never = never,
> = PublicEnumNameOrOptions extends { schema: keyof Database }
  ? Database[PublicEnumNameOrOptions['schema']]['Enums'][EnumName]
  : PublicEnumNameOrOptions extends keyof PublicSchema['Enums']
    ? PublicSchema['Enums'][PublicEnumNameOrOptions]
    : never;

/**
 * Unwraps a Supabase query builder promise into its resolved value.
 */
export type DbResult<T> = T extends PromiseLike<infer U> ? U : never;

/**
 * Unwraps a Supabase query builder promise into its `data` payload.
 */
export type DbResultOk<T> = T extends PromiseLike<infer U>
  ? U extends { data: infer D }
    ? D
    : never
  : never;

/**
 * A Supabase client fully typed against the project `Database` schema.
 */
export type TypedSupabaseClient = SupabaseClient<Database>;

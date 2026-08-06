/**
 * Supabase configuration constants.
 *
 * This module is CLIENT-SAFE and holds only non-secret configuration values.
 * Secret credentials (service role key) are never referenced here — they are
 * resolved only inside the guarded server module `lib/supabase/admin.ts`.
 */

export const SUPABASE_CONFIG = {
  /** Default PostgreSQL schema used by the application. */
  schema: 'public',

  /** Storage bucket names reserved for future file-upload features. */
  storageBuckets: {
    productImages: 'product-images',
    customerAvatars: 'customer-avatars',
    supplierDocuments: 'supplier-documents',
    exportFiles: 'export-files',
  },

  /** Maximum rows requested in a single query when no explicit limit is set. */
  maxPageSize: 100,
} as const;

export type StorageBucketName =
  (typeof SUPABASE_CONFIG.storageBuckets)[keyof typeof SUPABASE_CONFIG.storageBuckets];

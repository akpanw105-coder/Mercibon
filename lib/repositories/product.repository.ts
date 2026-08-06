import { Repository, type RepositoryRecord } from './base-repository';
import {
  repositoryFail,
  repositoryOk,
  type RepositoryResultErr,
  type RepositoryResultOk,
} from './repository.types';
import { NotFoundError, SupabaseServiceError } from '@/lib/errors/app-error';

/**
 * Product catalogue repository (Phase 16 — Products & Categories).
 *
 * Queries the `products` table through the typed Supabase client, embedding
 * `categories(name)` and `unit_conversions(*)` so a single request returns the
 * joined data the UI renders. Deletes are soft (`is_active = false`) because
 * products are referenced by sale/purchase line items.
 */

export interface ProductRecord extends RepositoryRecord {
  readonly name: string;
  readonly code: string;
  readonly category_id: string;
  readonly base_unit: string;
  readonly cost_price_base: number;
  readonly selling_price_base: number;
  readonly current_stock_base: number;
  readonly reorder_level_base: number;
  readonly image_url: string | null;
  readonly is_active: boolean;
  readonly brand: string | null;
  readonly description: string | null;
  readonly supplier: string | null;
  readonly notes: string | null;
  readonly created_at: string;
  readonly updated_at: string;
}

export type CreateProductInput = Omit<
  ProductRecord,
  'id' | 'created_at' | 'updated_at' | 'is_active' | 'image_url'
> & { readonly is_active?: boolean; readonly image_url?: string | null };

export type UpdateProductInput = Partial<
  Omit<ProductRecord, 'id' | 'created_at' | 'updated_at'>
>;

export type ProductStockStatus = 'In Stock' | 'Low Stock' | 'Critical' | 'Out of Stock';

export interface ProductUnitRow {
  readonly id: string;
  readonly unit_name: string;
  readonly conversion_factor: number;
  readonly selling_price: number;
  readonly is_default_selling_unit: boolean;
}

/** A product row with its joined category name and unit conversions. */
export interface ProductSearchRow extends ProductRecord {
  readonly categories: { readonly name: string } | null;
  readonly unit_conversions: ProductUnitRow[];
}

export interface ProductSearchParams {
  readonly page: number;
  readonly pageSize: number;
  readonly search?: string;
  readonly categoryName?: string;
  readonly status?: ProductStockStatus | '';
  readonly sortBy?: 'name-asc' | 'name-desc' | 'stock-asc' | 'stock-desc' | 'price-desc';
}

export interface ProductSearchResult {
  readonly items: ProductSearchRow[];
  readonly total: number;
}

const PRODUCT_SELECT = '*, categories(name), unit_conversions(*)';

function escapeLike(value: string): string {
  return value.replace(/[%_\\]/g, (match) => `\\${match}`);
}

export class ProductRepository extends Repository<
  ProductRecord,
  CreateProductInput,
  UpdateProductInput
> {
  protected readonly tableName = 'products';

  getAll(): Promise<RepositoryResultOk<ProductRecord[]> | RepositoryResultErr> {
    return this.search({ page: 1, pageSize: 1000 }).then((result) =>
      result.error ? result : repositoryOk(result.data.items),
    );
  }

  async getById(id: string): Promise<RepositoryResultOk<ProductSearchRow> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('products')
      .select(PRODUCT_SELECT)
      .eq('id', id)
      .maybeSingle()
      .returns<ProductSearchRow | null>();

    if (error) {
      return repositoryFail(new SupabaseServiceError('Failed to load the product.', { cause: error }));
    }
    if (!data) {
      return repositoryFail(new NotFoundError('Product not found.'));
    }
    return repositoryOk(data);
  }

  /** Returns a single product with joined category name and units. */
  async getProductDetail(id: string): Promise<RepositoryResultOk<ProductSearchRow> | RepositoryResultErr> {
    return this.getById(id);
  }

  async create(input: CreateProductInput): Promise<RepositoryResultOk<ProductRecord> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('products')
      .insert({
        name: input.name,
        code: input.code,
        category_id: input.category_id,
        base_unit: input.base_unit,
        cost_price_base: input.cost_price_base,
        selling_price_base: input.selling_price_base,
        current_stock_base: input.current_stock_base,
        reorder_level_base: input.reorder_level_base,
        image_url: input.image_url ?? null,
        is_active: input.is_active ?? true,
        brand: input.brand ?? null,
        description: input.description ?? null,
        supplier: input.supplier ?? null,
        notes: input.notes ?? null,
      })
      .select(PRODUCT_SELECT)
      .single()
      .returns<ProductSearchRow | null>();

    if (error) {
      return repositoryFail(new SupabaseServiceError('Failed to create the product.', { cause: error }));
    }
    if (!data) {
      return repositoryFail(new SupabaseServiceError('Failed to create the product.'));
    }
    return repositoryOk(data);
  }

  async update(id: string, changes: UpdateProductInput): Promise<RepositoryResultOk<ProductRecord> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('products')
      .update({
        name: changes.name,
        code: changes.code,
        category_id: changes.category_id,
        base_unit: changes.base_unit,
        cost_price_base: changes.cost_price_base,
        selling_price_base: changes.selling_price_base,
        current_stock_base: changes.current_stock_base,
        reorder_level_base: changes.reorder_level_base,
        image_url: changes.image_url ?? null,
        is_active: changes.is_active,
        brand: changes.brand ?? null,
        description: changes.description ?? null,
        supplier: changes.supplier ?? null,
        notes: changes.notes ?? null,
      })
      .eq('id', id)
      .select(PRODUCT_SELECT)
      .single()
      .returns<ProductSearchRow | null>();

    if (error) {
      return repositoryFail(new SupabaseServiceError('Failed to update the product.', { cause: error }));
    }
    if (!data) {
      return repositoryFail(new NotFoundError('Product not found.'));
    }
    return repositoryOk(data);
  }

  /** Soft delete: marks the product inactive so historic records keep their FK. */
  async delete(id: string): Promise<RepositoryResultOk<void> | RepositoryResultErr> {
    const { error } = await this.supabase
      .from('products')
      .update({ is_active: false })
      .eq('id', id);

    if (error) {
      return repositoryFail(new SupabaseServiceError('Failed to delete the product.', { cause: error }));
    }
    return repositoryOk(undefined);
  }

  /**
   * Filters, sorts and paginates the product catalogue.
   *
   * Search and category filters are applied in SQL; stock-status filtering,
   * sorting and pagination are applied in JavaScript because the Critical/Low
   * thresholds are per-row arithmetic (`reorder_level_base * 0.5`) that
   * PostgREST filter values cannot express. This is correct and consistent for
   * catalogue-sized datasets; a stored view/RPC would be the optimisation path
   * if the catalogue grows large.
   */
  async search(params: ProductSearchParams): Promise<RepositoryResultOk<ProductSearchResult> | RepositoryResultErr> {
    const { page, pageSize } = params;

    let query = this.supabase
      .from('products')
      .select(PRODUCT_SELECT)
      .eq('is_active', true);

    const term = params.search?.trim();
    if (term) {
      const escaped = escapeLike(term);
      query = query.or(
        `name.ilike.%${escaped}%,code.ilike.%${escaped}%,categories.name.ilike.%${escaped}%`,
      );
    }

    if (params.categoryName) {
      query = query.eq('categories.name', params.categoryName);
    }

    const { data, error } = await query.returns<ProductSearchRow[]>();

    if (error) {
      return repositoryFail(new SupabaseServiceError('Failed to load products.', { cause: error }));
    }

    const items = (data ?? [])
      .filter((product) => !params.status || classifyProductStatus(product) === params.status)
      .sort((a, b) => sortProducts(a, b, params.sortBy));

    const from = Math.max(0, (page - 1) * pageSize);
    const to = from + pageSize;

    return repositoryOk({
      items: items.slice(from, to),
      total: items.length,
    });
  }
}

export function classifyProductStatus(product: ProductRecord): ProductStockStatus {
  const current = product.current_stock_base;
  const reorder = product.reorder_level_base;
  if (current <= 0) return 'Out of Stock';
  if (reorder > 0 && current <= reorder * 0.5) return 'Critical';
  if (reorder > 0 && current <= reorder) return 'Low Stock';
  return 'In Stock';
}

function sortProducts(
  a: ProductRecord,
  b: ProductRecord,
  sortBy: ProductSearchParams['sortBy'],
): number {
  switch (sortBy) {
    case 'name-desc':
      return b.name.localeCompare(a.name);
    case 'stock-asc':
      return a.current_stock_base - b.current_stock_base;
    case 'stock-desc':
      return b.current_stock_base - a.current_stock_base;
    case 'price-desc':
      return b.selling_price_base - a.selling_price_base;
    default:
      return a.name.localeCompare(b.name);
  }
}

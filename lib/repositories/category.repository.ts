import { Repository, type RepositoryRecord } from './base-repository';
import {
  repositoryFail,
  repositoryOk,
  type RepositoryResultErr,
  type RepositoryResultOk,
} from './repository.types';
import { NotFoundError, SupabaseServiceError } from '@/lib/errors/app-error';

/**
 * Product category repository (Phase 16 — Products & Categories).
 *
 * Queries the `categories` table. Deletes are soft (`is_active = false`) so
 * existing products keep their FK; inactive categories are excluded from
 * listings and from the product form's dropdown.
 */

export interface CategoryRecord extends RepositoryRecord {
  readonly name: string;
  readonly description: string | null;
  readonly is_active: boolean;
  readonly created_at: string;
  readonly updated_at: string;
}

export type CreateCategoryInput = Omit<
  CategoryRecord,
  'id' | 'created_at' | 'updated_at' | 'is_active'
> & { readonly is_active?: boolean };

export type UpdateCategoryInput = Partial<
  Omit<CategoryRecord, 'id' | 'created_at' | 'updated_at'>
>;

/** A category plus aggregate statistics computed from its products. */
export interface CategoryStatsRow extends CategoryRecord {
  readonly productCount: number;
  readonly totalStockQuantity: number;
  readonly totalInventoryValue: number;
}

export class CategoryRepository extends Repository<
  CategoryRecord,
  CreateCategoryInput,
  UpdateCategoryInput
> {
  protected readonly tableName = 'categories';

  async getAll(): Promise<RepositoryResultOk<CategoryRecord[]> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('name', { ascending: true })
      .returns<CategoryRecord[]>();

    if (error) {
      return repositoryFail(new SupabaseServiceError('Failed to load categories.', { cause: error }));
    }
    return repositoryOk(data ?? []);
  }

  async getById(id: string): Promise<RepositoryResultOk<CategoryRecord> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('categories')
      .select('*')
      .eq('id', id)
      .maybeSingle()
      .returns<CategoryRecord | null>();

    if (error) {
      return repositoryFail(new SupabaseServiceError('Failed to load the category.', { cause: error }));
    }
    if (!data) {
      return repositoryFail(new NotFoundError('Category not found.'));
    }
    return repositoryOk(data);
  }

  /**
   * Lists categories with per-category product stats (count, total stock and
   * inventory value). Stats are computed from the joined `products` rows.
   */
  async listWithStats(): Promise<RepositoryResultOk<CategoryStatsRow[]> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('categories')
      .select(
        '*, products(id, current_stock_base, cost_price_base, is_active)',
      )
      .eq('is_active', true)
      .order('name', { ascending: true })
      .returns<
        Array<CategoryRecord & { products: Array<{ current_stock_base: number; cost_price_base: number }> }>
      >();

    if (error) {
      return repositoryFail(new SupabaseServiceError('Failed to load categories.', { cause: error }));
    }

    const rows = (data ?? []).map((category) => {
      const products = category.products ?? [];
      const totalStockQuantity = products.reduce(
        (sum, product) => sum + product.current_stock_base,
        0,
      );
      const totalInventoryValue = products.reduce(
        (sum, product) => sum + product.current_stock_base * product.cost_price_base,
        0,
      );
      return {
        id: category.id,
        name: category.name,
        description: category.description,
        is_active: category.is_active,
        created_at: category.created_at,
        updated_at: category.updated_at,
        productCount: products.length,
        totalStockQuantity,
        totalInventoryValue,
      };
    });

    return repositoryOk(rows);
  }

  async create(input: CreateCategoryInput): Promise<RepositoryResultOk<CategoryRecord> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('categories')
      .insert({
        name: input.name,
        description: input.description ?? null,
        is_active: input.is_active ?? true,
      })
      .select('*')
      .single()
      .returns<CategoryRecord | null>();

    if (error) {
      return repositoryFail(new SupabaseServiceError('Failed to create the category.', { cause: error }));
    }
    if (!data) {
      return repositoryFail(new SupabaseServiceError('Failed to create the category.'));
    }
    return repositoryOk(data);
  }

  async update(id: string, changes: UpdateCategoryInput): Promise<RepositoryResultOk<CategoryRecord> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('categories')
      .update({
        name: changes.name,
        description: changes.description ?? null,
        is_active: changes.is_active,
      })
      .eq('id', id)
      .select('*')
      .single()
      .returns<CategoryRecord | null>();

    if (error) {
      return repositoryFail(new SupabaseServiceError('Failed to update the category.', { cause: error }));
    }
    if (!data) {
      return repositoryFail(new NotFoundError('Category not found.'));
    }
    return repositoryOk(data);
  }

  /** Soft delete: marks the category inactive so existing products keep it. */
  async delete(id: string): Promise<RepositoryResultOk<void> | RepositoryResultErr> {
    const { error } = await this.supabase
      .from('categories')
      .update({ is_active: false })
      .eq('id', id);

    if (error) {
      return repositoryFail(new SupabaseServiceError('Failed to delete the category.', { cause: error }));
    }
    return repositoryOk(undefined);
  }
}

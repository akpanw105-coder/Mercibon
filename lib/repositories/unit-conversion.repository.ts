import { Repository } from './base-repository';
import {
  repositoryFail,
  repositoryOk,
  type RepositoryResultErr,
  type RepositoryResultOk,
} from './repository.types';
import { SupabaseServiceError } from '@/lib/errors/app-error';

/**
 * Product unit-conversion repository (Phase 16 — Products & Categories).
 *
 * Manages the `unit_conversions` rows that describe how a product's base unit
 * converts to each selling unit. Rows are replaced wholesale on product
 * updates via `replaceForProduct` so the client always sends the full set.
 */

export interface UnitConversionRecord {
  readonly id: string;
  readonly product_id: string;
  readonly unit_name: string;
  readonly conversion_factor: number;
  readonly selling_price: number;
  readonly is_default_selling_unit: boolean;
  readonly created_at: string;
  readonly updated_at: string;
}

export type CreateUnitConversionInput = Omit<
  UnitConversionRecord,
  'id' | 'created_at' | 'updated_at'
>;

export class UnitConversionRepository extends Repository<UnitConversionRecord> {
  protected readonly tableName = 'unit_conversions';

  async listByProductId(productId: string): Promise<RepositoryResultOk<UnitConversionRecord[]> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('unit_conversions')
      .select('*')
      .eq('product_id', productId)
      .order('conversion_factor', { ascending: true })
      .returns<UnitConversionRecord[]>();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to load unit conversions.', { cause: error }),
      );
    }
    return repositoryOk(data ?? []);
  }

  async create(input: CreateUnitConversionInput): Promise<RepositoryResultOk<UnitConversionRecord> | RepositoryResultErr> {
    const { data, error } = await this.supabase
      .from('unit_conversions')
      .insert({
        product_id: input.product_id,
        unit_name: input.unit_name,
        conversion_factor: input.conversion_factor,
        selling_price: input.selling_price,
        is_default_selling_unit: input.is_default_selling_unit,
      })
      .select('*')
      .single()
      .returns<UnitConversionRecord | null>();

    if (error) {
      return repositoryFail(
        new SupabaseServiceError('Failed to save the unit conversion.', { cause: error }),
      );
    }
    if (!data) {
      return repositoryFail(new SupabaseServiceError('Failed to save the unit conversion.'));
    }
    return repositoryOk(data);
  }

  /** Replaces every unit-conversion row for a product with the given set. */
  async replaceForProduct(
    productId: string,
    units: Array<Omit<CreateUnitConversionInput, 'product_id'>>,
  ): Promise<RepositoryResultOk<void> | RepositoryResultErr> {
    const { error: deleteError } = await this.supabase
      .from('unit_conversions')
      .delete()
      .eq('product_id', productId);

    if (deleteError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to update unit conversions.', { cause: deleteError }),
      );
    }

    if (units.length === 0) {
      return repositoryOk(undefined);
    }

    const { error: insertError } = await this.supabase.from('unit_conversions').insert(
      units.map((unit) => ({
        product_id: productId,
        unit_name: unit.unit_name,
        conversion_factor: unit.conversion_factor,
        selling_price: unit.selling_price,
        is_default_selling_unit: unit.is_default_selling_unit,
      })),
    );

    if (insertError) {
      return repositoryFail(
        new SupabaseServiceError('Failed to update unit conversions.', { cause: insertError }),
      );
    }
    return repositoryOk(undefined);
  }
}

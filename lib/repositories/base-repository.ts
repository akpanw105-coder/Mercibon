import { ConfigurationError, NotImplementedError } from '@/lib/errors/app-error';
import { assertServerOnly } from '@/lib/runtime';
import type { TypedSupabaseClient } from '@/types/database';
import type { RepositoryResult } from './repository.types';

assertServerOnly('lib/repositories');

/**
 * Every record that a repository manages has an `id`.
 * Concrete row types are placeholders until the Supabase schema is generated.
 */
export interface RepositoryRecord {
  readonly id: string;
}

/**
 * Generic repository contract shared by every module repository.
 *
 * Phase 15 ships the template only: each method intentionally throws
 * `NotImplementedError`. Later phases will inject a typed Supabase client and
 * replace each method body with real (RLS-aware) queries while keeping this
 * exact public contract, so callers never change.
 *
 * - Repositories are server-only by design and guarded against browser imports.
 * - Repositories never throw for expected failures — they return a
 *   `RepositoryResult` so callers can pattern-match on `data` vs `error`.
 */
export abstract class Repository<
  TEntity extends RepositoryRecord,
  TCreate = Omit<TEntity, 'id'>,
  TUpdate = Partial<TEntity>,
> {
  /** Supabase table backing this repository. Must match the generated schema. */
  protected abstract readonly tableName: string;

  /** Typed Supabase client. Injected in a later phase; unused while methods throw. */
  protected readonly client: TypedSupabaseClient | null;

  constructor(client: TypedSupabaseClient | null = null) {
    this.client = client;
  }

  /**
   * The typed Supabase client, guaranteed non-null for concrete repositories.
   * Throws a descriptive `ConfigurationError` when a repository is used
   * without an injected client instead of failing on a confusing null access.
   */
  protected get supabase(): TypedSupabaseClient {
    if (!this.client) {
      throw new ConfigurationError(
        `Repository "${this.constructor.name}" has no Supabase client injected. ` +
          'Construct it with a server client before calling any method.',
      );
    }
    return this.client;
  }

  /** TODO: return all rows for the table. */
  getAll(): Promise<RepositoryResult<TEntity[]>> {
    return this.notImplemented('getAll');
  }

  /** TODO: return a single row by primary key. */
  getById(id: string): Promise<RepositoryResult<TEntity>> {
    return this.notImplemented('getById');
  }

  /** TODO: insert a new row. */
  create(input: TCreate): Promise<RepositoryResult<TEntity>> {
    return this.notImplemented('create');
  }

  /** TODO: update an existing row by primary key. */
  update(id: string, changes: TUpdate): Promise<RepositoryResult<TEntity>> {
    return this.notImplemented('update');
  }

  /** TODO: delete a row by primary key. */
  delete(id: string): Promise<RepositoryResult<void>> {
    return this.notImplemented('delete');
  }

  protected notImplemented(method: string): never {
    throw new NotImplementedError(
      `Repository "${this.constructor.name}.${method}" is not implemented yet. ` +
        'It will be connected to Supabase in a later phase.',
    );
  }
}

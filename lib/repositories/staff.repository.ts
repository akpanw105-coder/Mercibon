import { Repository, type RepositoryRecord } from './base-repository';

/**
 * PLACEHOLDER row type.
 * Replace with `Database['public']['Tables']['staff']['Row']` once the
 * schema is generated in the database phase.
 */
export interface StaffRecord extends RepositoryRecord {
  [key: string]: unknown;
}

export type CreateStaffInput = Omit<StaffRecord, 'id'>;
export type UpdateStaffInput = Partial<StaffRecord>;

/**
 * Staff / roles repository template.
 */
export class StaffRepository extends Repository<
  StaffRecord,
  CreateStaffInput,
  UpdateStaffInput
> {
  protected readonly tableName = 'staff';
}

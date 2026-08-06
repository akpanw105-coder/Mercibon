import { Repository, type RepositoryRecord } from './base-repository';

/**
 * PLACEHOLDER row type.
 * Replace with the generated schema type for the reports tables once the
 * schema is generated in the database phase.
 */
export interface ReportRecord extends RepositoryRecord {
  [key: string]: unknown;
}

export type CreateReportInput = Omit<ReportRecord, 'id'>;
export type UpdateReportInput = Partial<ReportRecord>;

/**
 * Reports / analytics repository template.
 */
export class ReportsRepository extends Repository<
  ReportRecord,
  CreateReportInput,
  UpdateReportInput
> {
  protected readonly tableName = 'reports';
}

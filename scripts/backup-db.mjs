/**
 * Live Supabase backup helper for the Mercibon Ventures project.
 *
 * The app's anon / service-role keys are not sufficient for `db dump` — the
 * Supabase CLI requires a linked project and a personal access token. Run this
 * once (or on a schedule) from the repo root:
 *
 *   export SUPABASE_ACCESS_TOKEN=<your personal access token>
 *   npx -y supabase@latest link --project-ref <project-ref>
 *   node scripts/backup-db.mjs
 *
 * Outputs two timestamped files into supabase/backups/:
 *   1. <date>_schema.sql — full public-schema DDL from the live database
 *   2. <date>_data.sql   — data-only dump (restore with `psql` or the CLI)
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const stamp = new Date().toISOString().slice(0, 10);
const outDir = join(process.cwd(), 'supabase', 'backups');
mkdirSync(outDir, { recursive: true });

const schemaFile = join(outDir, `${stamp}_schema.sql`);
const dataFile = join(outDir, `${stamp}_data.sql`);

function run(args) {
  console.log(`> supabase ${args.join(' ')}`);
  execFileSync('npx', ['-y', 'supabase@latest', ...args], { stdio: 'inherit' });
}

run(['db', 'dump', '--schema', 'public', '--file', schemaFile]);
run(['db', 'dump', '--data-only', '--file', dataFile]);

console.log(`Schema snapshot: ${schemaFile}`);
console.log(`Data backup:     ${dataFile}`);

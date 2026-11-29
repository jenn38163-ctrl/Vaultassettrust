import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { PgPoolLike } from '../server/ledger_persistence';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface MigrationFile {
  version: number;
  name: string;
  sql: string;
}

export interface MigrationResult {
  version: number;
  name: string;
  applied: boolean;
  durationMs: number;
}

export class MigrationRunner {
  private pool: PgPoolLike;
  private migrationsDir: string;

  constructor(pool: PgPoolLike, migrationsDir?: string) {
    this.pool = pool;
    this.migrationsDir = migrationsDir || path.resolve(__dirname, 'migrations');
  }

  public getMigrationFiles(): MigrationFile[] {
    if (!fs.existsSync(this.migrationsDir)) {
      return [];
    }

    const files = fs
      .readdirSync(this.migrationsDir)
      .filter((file) => file.endsWith('.sql'))
      .sort();

    return files.map((file) => {
      const match = file.match(/^(\d+)_(.+)\.sql$/);
      const version = match ? parseInt(match[1], 10) : 0;
      const name = match ? match[2] : file;
      const sqlContent = fs.readFileSync(path.join(this.migrationsDir, file), 'utf8');
      return {
        version,
        name,
        sql: sqlContent
      };
    });
  }

  public async runMigrations(): Promise<MigrationResult[]> {
    const client = await this.pool.connect();
    const results: MigrationResult[] = [];

    try {
      // 1. Ensure migrations tracking table exists
      await client.query(`
        CREATE TABLE IF NOT EXISTS _schema_migrations (
          version INT PRIMARY KEY,
          name VARCHAR(128) NOT NULL,
          applied_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
      `);

      // 2. Fetch already applied migration versions
      const appliedRes = await client.query<{ version: number }>(
        `SELECT version FROM _schema_migrations ORDER BY version ASC;`
      );
      const appliedSet = new Set<number>((appliedRes.rows || []).map((r) => r.version));

      // 3. Load migration files
      const migrations = this.getMigrationFiles();

      // 4. Execute each unapplied migration inside a transactional block
      for (const m of migrations) {
        if (appliedSet.has(m.version)) {
          results.push({
            version: m.version,
            name: m.name,
            applied: false,
            durationMs: 0
          });
          continue;
        }

        const start = Date.now();
        await client.query('BEGIN;');
        try {
          await client.query(m.sql);
          await client.query(
            `INSERT INTO _schema_migrations (version, name) VALUES ($1, $2);`,
            [m.version, m.name]
          );
          await client.query('COMMIT;');

          results.push({
            version: m.version,
            name: m.name,
            applied: true,
            durationMs: Date.now() - start
          });
        } catch (err) {
          await client.query('ROLLBACK;').catch(() => {});
          throw new Error(
            `Migration ${m.version} (${m.name}) failed: ${err instanceof Error ? err.message : String(err)}`
          );
        }
      }

      return results;
    } finally {
      client.release();
    }
  }

  public async getAppliedMigrations(): Promise<{ version: number; name: string; appliedAt: string }[]> {
    const res = await this.pool.query<{ version: number; name: string; applied_at: string }>(
      `SELECT version, name, applied_at FROM _schema_migrations ORDER BY version ASC;`
    );
    return (res.rows || []).map((r) => ({
      version: r.version,
      name: r.name,
      appliedAt: r.applied_at
    }));
  }
}

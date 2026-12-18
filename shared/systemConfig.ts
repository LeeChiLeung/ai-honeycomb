import type { SystemConfig } from "./systemConfig.types";
export type { SystemConfig } from "./systemConfig.types";

import { defaultSystemConfig, normalizeSystemConfig } from "./systemConfigDefaults";
export { defaultSystemConfig } from "./systemConfigDefaults";

// Both API services use Knex against the same MySQL database.
interface SystemConfigDatabase {
  raw<T = unknown>(sql: string, bindings?: string[]): PromiseLike<T>;
}

export async function initializeSystemConfig(db: SystemConfigDatabase): Promise<void> {
  await db.raw(`
    CREATE TABLE IF NOT EXISTS t_systemConfig (
      id TINYINT UNSIGNED NOT NULL,
      config JSON NOT NULL,
      updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      CHECK (id = 1)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci
  `);
  // The two APIs may start concurrently. Initializing an existing row must be a no-op.
  await db.raw(
    "INSERT INTO t_systemConfig (id, config) VALUES (1, ?) ON DUPLICATE KEY UPDATE id = id",
    [JSON.stringify(defaultSystemConfig)],
  );
}

export async function getSystemConfig(db: SystemConfigDatabase): Promise<SystemConfig> {
  const [rows] = await db.raw<[{ config: SystemConfig | string }[], unknown]>(
    "SELECT config FROM t_systemConfig WHERE id = 1",
  );
  if (!rows[0]) throw new Error("系统配置未初始化");

  const stored = typeof rows[0].config === "string" ? JSON.parse(rows[0].config) : rows[0].config;
  return normalizeSystemConfig(stored);
}

export async function saveSystemConfig(db: SystemConfigDatabase, changes: Partial<SystemConfig>): Promise<SystemConfig> {
  // Atomic JSON merge preserves other fields when different settings are updated concurrently.
  await db.raw("UPDATE t_systemConfig SET config = JSON_MERGE_PATCH(config, ?) WHERE id = 1", [JSON.stringify(changes)]);
  return getSystemConfig(db);
}

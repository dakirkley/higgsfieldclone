import "server-only"

import { db } from "@/lib/db/mongo"
import { ensureIndexes, INDEXES_VERSION } from "@/lib/db/indexes"
import { PRESET_SEED } from "@/lib/presets/seed-data"
import { seedPresets } from "@/lib/presets"

interface InitMarker {
  _id: "db-init"
  fingerprint: string
  at: Date
}

/** Changes when an index is added or the niche's preset list changes. */
function fingerprint(): string {
  return `${INDEXES_VERSION}|${PRESET_SEED.map((seed) => seed.slug).join(",")}`
}

/**
 * Idempotent database setup (indexes + preset seed, the work of
 * `pnpm db:init`) for a production server start. A marker document makes
 * later starts cost one read; the work reruns only when the fingerprint
 * changes. Awaited by the instrumentation hook so a serverless function
 * can't be frozen halfway through.
 */
export async function ensureDatabaseReady(): Promise<
  "ready" | { indexes: number; presets: number }
> {
  const database = await db()
  const meta = database.collection<InitMarker>("app_meta")
  const expected = fingerprint()
  const marker = await meta.findOne({ _id: "db-init" })
  if (marker?.fingerprint === expected) return "ready"
  const indexes = await ensureIndexes(database)
  const presets = await seedPresets()
  await meta.updateOne(
    { _id: "db-init" },
    { $set: { fingerprint: expected, at: new Date() } },
    { upsert: true }
  )
  return { indexes: indexes.length, presets }
}

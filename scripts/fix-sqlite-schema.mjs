// One-off helper for the local SQLite preview: adds new columns in place,
// because the automatic schema sync tries to rebuild tables and fails.
import { DatabaseSync } from 'node:sqlite'
import fs from 'node:fs'
for (const l of (fs.existsSync('.env') ? fs.readFileSync('.env', 'utf8') : '').split(/\r?\n/)) { const m = l.match(/^(DATABASE_URL|DATABASE_URI)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim() }
const url = process.env.DATABASE_URI || process.env.DATABASE_URL || 'file:./dooreed.db'
if (url.startsWith('postgres')) { console.log('Postgres: nothing to do.'); process.exit(0) }
const db = new DatabaseSync(url.replace(/^file:/, ''))
const q = (sql) => ({ rows: db.prepare(sql).all() })
for (const r of q("select name from sqlite_master where type='table' and name like '\\_\\_new\\_%' escape '\\'").rows) {
  db.exec(`drop table "${r.name}"`); console.log('dropped', r.name)
}
const want = [
  ['settings', 'instagram', 'text'],
  ['pages_blocks_practice_grid_items', 'icon', 'text'],
  ['_pages_v_blocks_practice_grid_items', 'icon', 'text'],
]
for (const [t, c, type] of want) {
  const cols = q(`pragma table_info("${t}")`).rows.map((r) => r.name)
  if (!cols.length) continue
  if (!cols.includes(c)) { db.exec(`alter table "${t}" add column "${c}" ${type}`); console.log('added', t, c) }
}
console.log('Schema OK.')

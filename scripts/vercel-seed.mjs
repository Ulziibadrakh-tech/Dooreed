// Fills the Vercel (Neon Postgres + Blob) database from the old WordPress export.
// Reads credentials from .env.vercel, runs migrations, then the importer.
// Usage: MEDIA_DIR=/path/to/media_files pnpm vercel:seed
import fs from 'node:fs'
import { spawnSync } from 'node:child_process'

const file = process.argv[2] || '.env.vercel'
if (!fs.existsSync(file)) { console.error(`Missing ${file}. See README > Deploy on Vercel.`); process.exit(1) }
for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*(#.*)?$/)
  if (m) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '')
}
if (!/^postgres/.test(process.env.DATABASE_URL || process.env.POSTGRES_URL || '')) { console.error('DATABASE_URL must be the Neon postgres:// URL.'); process.exit(1) }
if (!process.env.BLOB_READ_WRITE_TOKEN) console.warn('Warning: BLOB_READ_WRITE_TOKEN is empty, images will not reach Vercel Blob.')

const run = (args) => {
  const r = spawnSync('npx', ['payload', ...args], { stdio: 'inherit', shell: true, env: { ...process.env, NODE_OPTIONS: '--no-deprecation' } })
  if (r.status !== 0) process.exit(r.status ?? 1)
}
run(['migrate'])
run(['run', 'src/seed/import.ts'])
console.log('Done. Now redeploy the project in Vercel.')

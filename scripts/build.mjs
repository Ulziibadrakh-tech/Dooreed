// Build entry point. On Postgres (Vercel + Neon) it applies database migrations once,
// before Next.js starts its parallel build workers, then runs `next build`.
import { spawnSync } from 'node:child_process'

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL || ''
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { stdio: 'inherit', shell: true, env: { ...process.env, NODE_OPTIONS: '--no-deprecation --max-old-space-size=8000' } })
  if (r.status !== 0) process.exit(r.status ?? 1)
}

if (process.env.VERCEL && !url.startsWith('postgres')) {
  console.error('\n✖ No database found. In Vercel open the project > Storage, add Neon (Postgres), connect it to this project, then redeploy.\n')
  process.exit(1)
}
if (process.env.VERCEL && !process.env.PAYLOAD_SECRET) {
  console.error('\n✖ PAYLOAD_SECRET is not set. Add it under Settings > Environment Variables (any long random text), then redeploy.\n')
  process.exit(1)
}
if (url.startsWith('postgres')) {
  console.log('Applying database migrations…')
  run('npx', ['payload', 'migrate'])
}
run('npx', ['next', 'build'])

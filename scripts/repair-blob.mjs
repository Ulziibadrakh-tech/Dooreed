// Re-uploads every media file (original + resized versions) to Vercel Blob, using the names already stored in the database.
// Usage (from the project folder): node scripts/repair-blob.mjs <MEDIA_DIR>   (set ONLY=<filename> to redo one file)
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const MEDIA_DIR = process.argv[2] || process.env.MEDIA_DIR
const SITE = process.env.SITE || 'https://dooreed.vercel.app'
for (const line of fs.readFileSync('.env.vercel', 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/)
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2]
}
const token = process.env.BLOB_READ_WRITE_TOKEN
if (!token || !MEDIA_DIR) { console.error('Need BLOB_READ_WRITE_TOKEN in .env.vercel and MEDIA_DIR'); process.exit(1) }

const files = fs.readdirSync(MEDIA_DIR)
const byBase = new Map()
for (const f of files) byBase.set(f.replace(/\.[^.]+$/, '').toLowerCase(), f)
const findLocal = (filename) => {
  const base = filename.replace(/\.[^.]+$/, '').toLowerCase()
  return byBase.get(base) || byBase.get(base.replace(/-\d+$/, ''))
}

async function put(name, body, type) {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(`https://vercel.com/api/blob/?pathname=${encodeURIComponent(name)}`, {
      method: 'PUT',
      body,
      headers: {
        authorization: `Bearer ${token}`,
        'x-api-version': '12',
        'x-content-type': type,
        'x-add-random-suffix': '0',
        'x-allow-overwrite': '1',
        'x-cache-control-max-age': '31536000',
        'x-vercel-blob-access': 'public',
      },
    })
    if (r.ok) return
    if (i === 3) throw new Error(`${r.status} ${await r.text()}`)
    await new Promise((s) => setTimeout(s, 1500 * (i + 1)))
  }
}

const res = await fetch(`${SITE}/api/media?limit=1000&depth=0`)
const { docs } = await res.json()
console.log(`${docs.length} media records`)
let ok = 0, missing = 0, failed = 0
for (const d of docs) {
  if (process.env.ONLY && d.filename !== process.env.ONLY) continue
  const local = findLocal(d.filename)
  if (!local) { console.warn('  no local file for', d.filename); missing++; continue }
  const src = path.join(MEDIA_DIR, local)
  try {
    if (!d.mimeType?.startsWith('image/') || /svg|gif/.test(d.mimeType)) {
      await put(d.filename, fs.readFileSync(src), d.mimeType)
    } else {
      const base = sharp(src, { failOn: 'none' }).rotate()
      const main = await base.clone().resize({ width: 2400, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer()
      await put(d.filename, main, 'image/webp')
      for (const [name, s] of Object.entries(d.sizes || {})) {
        if (!s?.filename) continue
        let img = base.clone()
        if (name === 'og') img = img.resize(s.width, s.height, { fit: 'cover', position: 'centre' }).jpeg({ quality: 82 })
        else img = img.resize({ width: s.width, height: s.height, fit: 'fill' }).webp({ quality: name === 'thumb' ? 78 : name === 'card' ? 80 : 82 })
        await put(s.filename, await img.toBuffer(), s.mimeType || (name === 'og' ? 'image/jpeg' : 'image/webp'))
      }
    }
    ok++
    if (ok % 20 === 0) console.log(`  ${ok} done`)
  } catch (e) {
    failed++
    console.warn('  failed', d.filename, e.message)
  }
}
console.log(`Finished: ${ok} uploaded, ${missing} without local file, ${failed} failed.`)

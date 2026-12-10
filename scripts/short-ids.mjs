// The short ids of a package's records (inventory-app ADR 009, M19 B4). A
// site names a record by a reference that ends in its short id, the last 8
// hexadecimal characters of its UUID (`/item/ataifor-bowl-9b4f89d0`), and
// finds it by that alone, in its own package. The last, as viewer-core's
// `shortId` takes them: the first of a UUIDv7 are its creation time. Two
// records of one entity that share a short id would make that ambiguous:
// such a package is refused. If it ever happens, the length is raised in
// viewer-core for every site, not worked around for one record.
//
// check.mjs runs this on every package it checks; the inventory's export
// batch runs it on each package it stages:
//
//   node scripts/short-ids.mjs <package folder>...
import { readFileSync, readdirSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const SHORT_ID_LENGTH = 8
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * The clashes in the package at `dir`: one message per short id that two or
 * more records of one entity file share, naming the file and every record.
 * A record file is a top-level `<entity>.json` holding an array of records;
 * ids that are not UUIDs (a country's or a language's ISO code) are not
 * named by short id and are left out.
 */
export function shortIdClashes(dir) {
  const messages = []
  const files = readdirSync(dir).filter((file) => file.endsWith('.json') && file !== 'package.json' && file !== 'manifest.json').sort()
  for (const file of files) {
    let records
    try {
      records = JSON.parse(readFileSync(join(dir, file), 'utf-8'))
    } catch {
      continue // check.mjs reports a file that is not JSON
    }
    if (!Array.isArray(records)) continue
    const byShortId = new Map()
    for (const record of records) {
      const id = typeof record?.id === 'string' ? record.id.toLowerCase() : ''
      if (!UUID.test(id)) continue
      const short = id.slice(-SHORT_ID_LENGTH)
      const ids = byShortId.get(short) ?? new Set()
      ids.add(id)
      byShortId.set(short, ids)
    }
    for (const [short, ids] of byShortId) {
      if (ids.size > 1) {
        messages.push(`${file}: ${[...ids].sort().join(' and ')} share the short id ${short}; ` +
          'a site could not tell them apart (ADR 009): raise the short id length in viewer-core')
      }
    }
  }
  return messages
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dirs = process.argv.slice(2)
  if (dirs.length === 0) {
    console.error('usage: node scripts/short-ids.mjs <package folder>...')
    process.exit(2)
  }
  let failed = false
  for (const dir of dirs) {
    const clashes = shortIdClashes(dir)
    for (const message of clashes) console.error(`${basename(resolve(dir))}: ${message}`)
    if (clashes.length > 0) failed = true
    else console.log(`ok  ${basename(resolve(dir))}: every record's short id is its own`)
  }
  process.exit(failed ? 1 : 0)
}

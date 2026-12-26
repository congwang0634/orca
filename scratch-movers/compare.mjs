import fs from 'node:fs'
import path from 'node:path'
const load = (f) => { const o = {}; for (const t of JSON.parse(fs.readFileSync(f, 'utf8')).testResults) { const file = path.relative(process.cwd(), t.name).replaceAll('\\', '/'); if (!t.assertionResults.length) o[file] = 'file ' + t.status; for (const a of t.assertionResults) o[file + ' > ' + a.fullName] = a.status } return o }
const [a, b] = process.argv.slice(2).map(load), count = (o) => Object.values(o).reduce((m, s) => ((m[s] = (m[s] ?? 0) + 1), m), {})
console.log('main', count(a)); console.log('PR  ', count(b))
let bad = 0
for (const k of [...new Set([...Object.keys(a), ...Object.keys(b)])].sort()) if (a[k] !== b[k]) { console.log(`DIFFERS main ${a[k]} | PR ${b[k]} | ${k}`); if (a[k] !== undefined || b[k] === 'failed') bad++ } else if (a[k] === 'failed' || a[k] === 'file failed') console.log('fails on both |', k)
console.log(bad ? `${bad} regressions or changes` : 'No test changed its result'); process.exitCode = bad ? 1 : 0

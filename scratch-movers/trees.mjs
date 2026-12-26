// node trees.mjs <root on volume 1> <root on volume 2 or ''>: main vs PR on the same made-up homes; main runs twice as a control
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { createHash } from 'node:crypto'
const [R1, R2] = process.argv.slice(2), here = import.meta.dirname, win = process.platform === 'win32', J = path.join
const only = process.env.ONLY?.split(',')
const H = J(R1, 'u'), ST = J(H, '.codex'), CL = J(H, '.claude'), D = J(R1, 'data'), PEND = J(D, 'pending')
let AC, PR, DATA
const w = (p, c) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, c) }
const uu = (t, i) => `${t}${String(i).padStart(7, '0')}-1111-4222-8333-444444444444`
const roll = (t, i, d = '01') => `rollout-2026-01-${d}T10-00-00-${uu(t, i)}.jsonl`
const line = (o) => JSON.stringify(o) + '\n', body = (t, i) => line({ type: 'session_meta', id: uu(t, i) }) + line({ text: `é ${t}${i} ` + 'w '.repeat(50) })
const jl = (target, at) => { fs.mkdirSync(path.dirname(at), { recursive: true }); fs.symlinkSync(target, at, win ? 'junction' : 'dir') }
const store = () => { for (let i = 0; i < 4; i++) w(J(ST, 'sessions/2026/01/01', roll('a', i)), body('a', i)); w(J(ST, 'archived_sessions', roll('a', 60)), body('a', 60)); w(J(ST, 'config.toml'), 'model = "gpt-5"\n'); w(J(ST, 'auth.json'), '{}') }
const acct = () => { for (let i = 0; i < 4; i++) w(J(AC, 'sessions/2026/01/01', roll('b', i)), body('b', i)); w(J(AC, 'sessions/2026/02/03', roll('b', 50, '03')), body('b', 50)); w(J(AC, 'archived_sessions', roll('b', 60)), body('b', 60)); w(J(AC, 'config.toml'), '# mine\nmodel = "gpt-5"\n'); w(J(AC, 'auth.json'), '{"k":1}'); w(J(AC, 'log/a.log'), 'x'); w(J(AC, '.orca-managed-home'), 'acc1\n') }
const base = () => { store(); acct() }
const go = (v, a) => spawnSync(process.execPath, [J(here, v + '.mjs'), ...a], { encoding: 'utf8', windowsHide: true, timeout: 90000, cwd: here, env: { ...process.env, USERPROFILE: H, HOME: H, CLAUDE_CONFIG_DIR: '', CODEX_HOME: '' } })
const SH = () => ['share', AC, ST, PEND], UN = () => ['unshare', AC, ST], CP = () => ['claude', DATA, H]
const CASES = ['b.jsonl', 'B2.jsonl', '_c.jsonl', 'Zed.jsonl', 'apple.jsonl', 'Éa.jsonl', 'éb.jsonl', 'a-1.jsonl', 'A_1.jsonl', '10.jsonl', '9.jsonl']
const personal = () => { w(J(CL, 'projects/-u-a', uu('a', 1) + '.jsonl'), body('a', 1)); w(J(CL, 'projects/-u-a/memory/MEMORY.md'), '# m\n'); w(J(CL, 'history.jsonl'), line({ display: 'one' }) + line({ display: 'two é' })); w(J(CL, 'settings.json'), '{"model":"opus","env":{"A":"1"}}\n'); w(J(CL, 'CLAUDE.md'), '# rules\n'); w(J(CL, 'commands/a.md'), 'hi\n'); for (const s of ['s1', 'S2', 'apple', 'Zed', '_x']) w(J(CL, 'skills', s, 'SKILL.md'), s); w(J(CL, 'plugins/p.json'), '{}'); w(J(CL, 'Notes.txt'), 'N'); w(J(CL, 'alpha.txt'), 'a'); w(J(CL, '.credentials.json'), '{"x":1}'); w(J(H, '.claude.json'), JSON.stringify({ numStartups: 3, mcpServers: { a: { command: 'x' } } })) }
const profile = () => { w(J(PR, 'projects/-u-a', uu('b', 1) + '.jsonl'), body('b', 1)); w(J(PR, 'projects/-u-b', uu('b', 2) + '.jsonl'), body('b', 2)); w(J(PR, 'history.jsonl'), line({ display: 'two é' }) + line({ display: 'three' })); w(J(PR, 'todos/t.json'), '[1]'); w(J(PR, '.credentials.json'), '{"y":1}'); w(J(PR, 'settings.json'), '{"model":"sonnet"}\n'); w(J(PR, 'plugins/q.json'), '{}'); w(J(PR, 'skills/own/SKILL.md'), 'own') }
const both = () => { personal(); profile() }
const pend = () => { w(J(PR, 'history.jsonl.orca-profile-merge'), line({ display: 'old' }) + 'half'); w(J(PR, 'history.jsonl.orca-profile-merge.offset'), '5\n'); w(J(PR, 'history.jsonl.orca-profile-merge-2'), line({ display: 'gen2' })); w(J(PR, 'history.jsonl.orca-profile-merge-10'), line({ display: 'gen10' })) }
const first = (a) => { const r = go('main', a); if (r.status) throw Error('seed ' + r.stderr) }
const S = {
  new: [SH, base], noStore: [SH, acct], noAccount: [SH, store], already: [SH, () => { base(); first(SH()) }],
  alreadyNew: [SH, () => { base(); first(SH()); w(J(AC, 'newdir/x.json'), '1'); w(J(ST, 'storedir/y.json'), '2') }],
  conflicts: [SH, () => { base(); const d = 'sessions/2026/01/01'; w(J(AC, d, roll('a', 0)), body('b', 0) + 'mine\n'); w(J(AC, d, roll('a', 1)), body('a', 1)); w(J(AC, d, 'afile'), 'f'); w(J(ST, d, 'afile/in'), 'dir') }],
  caseOrder: [SH, () => { base(); for (const n of CASES) w(J(AC, 'sessions/2026/01/01', n), 'acct ' + n); for (const n of ['Beta', 'alpha', '_z', 'Éd', 'gamma']) w(J(AC, 'sessions', n, 'f.jsonl'), n) }],
  caseClash: [SH, () => { base(); const d = 'sessions/2026/01/01'; for (const n of CASES) { w(J(AC, d, n), 'acct ' + n); w(J(ST, d, n.toUpperCase()), 'store ' + n) } w(J(AC, 'sessions/Folder/In.jsonl'), 'a'); w(J(ST, 'sessions/fOLDER/iN.jsonl'), 's'); w(J(ST, 'sessions/fOLDER/other.jsonl'), 's') }],
  leftover: [SH, () => { base(); fs.renameSync(J(AC, 'sessions'), J(AC, 'sessions.orca-profile-merge')) }],
  leftoverBoth: [SH, () => { base(); fs.cpSync(J(AC, 'sessions'), J(AC, 'sessions.orca-profile-merge'), { recursive: true }); w(J(AC, 'sessions.orca-profile-merge/2026/01/01', roll('a', 0)), 'left conflict\n'); w(J(AC, 'sessions/2026/01/01', roll('a', 0)), 'new conflict\n') }],
  twins: [SH, () => { base(); const e = 'sessions/2026/05/05'; w(J(AC, e, roll('d', 30)), 'p'); w(J(AC, e, roll('d', 30) + '.zst'), 'z'); w(J(AC, e, roll('d', 31) + '.zst'), 'z') }],
  memories: [SH, () => { base(); for (const n of ['a.md', 'B.md', '_c.md', 'sub/É.md']) w(J(ST, 'memories', n), 's ' + n); jl(J(ST, 'memories'), J(AC, 'memories')); w(J(AC, 'memories.orca-profile-merge/c.md'), 'c'); w(J(AC, 'memories.orca-profile-merge/A.md'), 'mine a') }],
  junctionOwn: [SH, () => { base(); fs.rmSync(J(AC, 'sessions'), { recursive: true }); fs.mkdirSync(J(H, 'mine')); jl(J(H, 'mine'), J(AC, 'sessions')) }],
  junctionBroken: [SH, () => { base(); fs.rmSync(J(AC, 'sessions'), { recursive: true }); fs.mkdirSync(J(H, 'gone')); jl(J(H, 'gone'), J(AC, 'sessions')); fs.rmdirSync(J(H, 'gone')) }],
  junctionStore: [SH, () => { base(); fs.renameSync(J(ST, 'sessions'), J(H, 'sess')); jl(J(H, 'sess'), J(ST, 'sessions')) }],
  junctionInside: [SH, () => { base(); fs.mkdirSync(J(H, 'tgt')); w(J(H, 'tgt/x.jsonl'), 'x'); jl(J(H, 'tgt'), J(AC, 'sessions/2026/link')) }],
  unshare: [UN, () => { base(); w(J(AC, 'state_5.sqlite'), 'db'); w(J(AC, 'logs_1.sqlite'), 'db1'); first(SH()) }], unNever: [UN, base],
  reshare: [SH, () => { base(); first(SH()); first(UN()); w(J(AC, 'sessions/2026/03/01', roll('c', 1)), body('c', 1)) }],
  many: [SH, () => { base(); for (let i = 1000; i < 1600; i++) w(J(AC, `sessions/2026/${String(1 + i % 12).padStart(2, '0')}/01`, roll(i % 2 ? 'e' : 'E', i)), '' + i) }],
  kFresh: [CP, personal], kBoth: [CP, both], kNone: [CP, () => fs.mkdirSync(H, { recursive: true })], kOnlyProfile: [CP, profile],
  kAgain: [CP, () => { both(); first(CP()) }],
  kChanged: [CP, () => { both(); first(CP()); w(J(CL, 'settings.json'), '{"model":"haiku"}\n'); w(J(CL, 'skills/Beta/SKILL.md'), 'b'); fs.rmSync(J(CL, 'skills/s1'), { recursive: true }); w(J(PR, 'Notes.txt'), 'edited') }],
  kPending: [CP, () => { both(); pend() }], kPendingAgain: [CP, () => { both(); first(CP()); pend() }],
  kReplaced: [CP, () => { both(); first(CP()); const t = fs.readFileSync(J(CL, 'history.jsonl'), 'utf8'); fs.rmSync(J(CL, 'history.jsonl')); w(J(CL, 'history.jsonl'), t.split('\n').slice(1).join('\n')) }],
  kHistBad: [CP, () => { both(); w(J(PR, 'history.jsonl'), Buffer.concat([Buffer.from(line({ display: 'p1' }) + '{"c":1}\r\n{"d":"'), Buffer.from([0xff, 0xfe]), Buffer.from('"}\n{"half')])); w(J(CL, 'history.jsonl'), 'no newline') }],
  kCaseClash: [CP, () => { both(); for (const n of CASES) { w(J(PR, 'projects/-u-a', n), 'p ' + n); w(J(CL, 'projects/-U-A', n.toUpperCase()), 'c ' + n) } }],
  kConflicts: [CP, () => { both(); w(J(PR, 'projects/-u-a', uu('a', 1) + '.jsonl'), 'mine\n') }],
  kLeftover: [CP, () => { both(); fs.renameSync(J(PR, 'projects'), J(PR, 'projects.orca-profile-merge')) }],
  kJunctionProjects: [CP, () => { both(); fs.renameSync(J(CL, 'projects'), J(H, 'pj')); jl(J(H, 'pj'), J(CL, 'projects')) }],
  kJunctionHome: [CP, () => { both(); fs.renameSync(CL, J(H, 'dot')); jl(J(H, 'dot'), CL) }],
  kEmptyHome: [CP, () => { personal(); fs.mkdirSync(PR, { recursive: true }) }]
}
const X = ['new', 'conflicts', 'caseClash', 'memories', 'already', 'unshare', 'leftoverBoth', 'kFresh', 'kBoth', 'kPending', 'kPendingAgain', 'kAgain', 'kHistBad']
const force = (r) => { if (r && fs.existsSync(r)) fs.rmSync(r, { recursive: true, force: true, maxRetries: 5 }) }
const T0 = new Date('2024-01-02T03:04:05Z')
const walk = (p, f) => { for (const e of fs.readdirSync(p, { withFileTypes: true })) { const q = J(p, e.name); f(q, e); if (e.isDirectory()) walk(q, f) } }
const freeze = (r) => { if (fs.existsSync(r)) walk(r, (q, e) => { if (e.isFile()) fs.utimesSync(q, T0, T0) }) }
const norm = (s) => s.replace(/[0-9a-f]{8}-[0-9a-f]{4}-[47][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/g, (m) => /-1111-4222-/.test(m) ? m : 'UUID').replace(/\.\d+\.UUID/g, '.PID.UUID').replace(/20\d\d-\d\d-\d\dT[\d:.]+Z/g, 'ISO').replace(/\b1[789]\d{11}(\.\d+)?\b/g, 'NOW')
const jsonNorm = (s) => norm(s).replace(/"(ino|dev|ctimeNs|ctimeMs|mtimeNs|mtimeMs|recheckAt|recountAt)":("?)[\d.]+\2/g, '"$1":N')
function tree() { const o = {}, seen = {}; for (const [tag, r] of [['1', R1], ['2', R2]]) if (r && fs.existsSync(r)) walk(r, (q, e) => { const k = tag + norm(q.slice(r.length)).replaceAll('\\', '/'), s = fs.lstatSync(q, { bigint: true }); if (e.isSymbolicLink()) o[k] = 'L ' + fs.readlinkSync(q); else if (e.isDirectory()) o[k] = 'D' + (win ? '' : ' ' + (s.mode & 0o7777n).toString(8)); else { const b = fs.readFileSync(q), own = /\.orca-[^/]*\.json$|-sync\.json$|orca-profile-link$/.test(k); const g = seen[s.dev + ':' + s.ino] ??= k; o[k] = `F ${win ? '' : (s.mode & 0o7777n).toString(8)} n${s.nlink} ${g === k ? '' : '=' + g} ${own ? jsonNorm(b.toString()).replace(/^\d+:\d+$/m, 'ID') : createHash('sha1').update(b).digest('hex') + ' ' + b.length} ${s.mtimeMs === BigInt(+T0) ? 'T0' : 'new'}` } }); return o }
const diff = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => a[k] !== b[k]).map((k) => `${k}: ${String(a[k]).slice(0, 300)} | ${String(b[k]).slice(0, 300)}`)
// States where nothing moving would make the comparison meaningless.
const MOVES = new Set(['new', 'noStore', 'already', 'alreadyNew', 'conflicts', 'caseOrder', 'caseClash', 'leftover', 'leftoverBoth', 'twins', 'memories', 'junctionStore', 'junctionInside', 'unshare', 'reshare', 'many', 'kFresh', 'kBoth', 'kOnlyProfile', 'kPending', 'kCaseClash', 'kConflicts', 'kLeftover'])
let idle = 0, orders = 0, bad = 0, words = 0, n = 0
for (const x of R2 ? [false, true] : [false]) for (const [name, [args, make]] of Object.entries(S)) {
  if ((x && !X.includes(name)) || (only && !only.includes(name))) continue
  DATA = x ? J(R2, 'data') : D; AC = J(DATA, 'codex-accounts/acc1/home'); PR = J(DATA, 'claude-profiles/acc1/home')
  const o = {}; for (const v of ['main', 'main2', 'pr']) { force(R1); force(R2); fs.mkdirSync(H, { recursive: true }); fs.mkdirSync(DATA, { recursive: true }); make(); freeze(R1); if (R2) freeze(R2); const r = go(v.slice(0, 4), args()); const l = /^RESULT (.*)$/m.exec(r.stdout ?? '')?.[1]; o[v] = { t: tree(), a: `${r.status} ${l ? norm(l) : 'NO RESULT ' + r.stderr?.slice(0, 400)}` } }
  n++; const c = diff(o.main.t, o.main2.t), d = diff(o.main.t, o.pr.t), canon = (a) => { try { const p = JSON.parse(a.slice(a.indexOf('{'))); if (p.result?.surfaces) p.result.surfaces = Object.fromEntries(Object.entries(p.result.surfaces).sort()); return a.split(' ')[0] + JSON.stringify(p) } catch { return a } }, order = o.main.a !== o.pr.a && canon(o.main.a) === canon(o.pr.a), same = order || o.main.a === o.pr.a; if (order) orders++; if (d.length && !c.length) bad++; if (!same) words++
  const j = o.main.a.replace(/^\d+ /, ''); let short = j.slice(0, 60); try { const p = JSON.parse(j); short = (p.result.outcome ?? p.result) + ' warnings ' + (p.warnings.length + (p.result.warnings?.length ?? 0)) } catch {}
  const links = Object.values(o.main.t).filter((v) => v.startsWith('L ')).length, still = MOVES.has(name) && !x && !(name === 'unshare' ? short.startsWith('true') : /^(shared|prepared|incomplete)/.test(short) && links); if (still) idle++
  console.log(`${still ? 'NOTHING MOVED ' : ''}${d.length ? 'DIFF' : 'same'} ${name}${x ? ' (other volume)' : ''}: ${Object.keys(o.main.t).length} entries, ${links} links, ${short}; main vs main ${c.length}, main vs PR ${d.length}, answers ${order ? 'same, surfaces listed in another order' : same ? 'same' : 'DIFFER'}`)
  for (const l of [...c.slice(0, 3).map((q) => 'control ' + q), ...d.slice(0, 6)]) console.log('     ', l); if (!same) console.log('      main', o.main.a.slice(0, 900), '\n      PR  ', o.pr.a.slice(0, 900))
}
force(R1); force(R2); console.log(`TOTAL ${n} states on ${process.platform}: ${bad} with tree differences, ${words} with different answers, ${orders} list the same surfaces in another order, ${idle} moved nothing`); process.exitCode = bad || words || idle ? 1 : 0

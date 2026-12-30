/**
 * Publication gate for seed.json. This bundle is about curriculum content only:
 * a fresh install must start with every point unlit and no stored answers.
 */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import {
  buildLibrary,
  closure,
  findCycle,
  hasPlainMath,
  NODE_TYPES,
} from '../graph.js'

const raw = readFileSync(new URL('../seed.json', import.meta.url), 'utf8')
const seed = JSON.parse(raw)
const ALLOWED_NODE_FIELDS = new Set([
  'id', 'name', 'type', 'summary', 'hook', 'prerequisites', 'est_minutes', 'glossary',
])
const EXPECTED_CANONICAL_SHA256 = 'a53987f295f9e51eb103475aff139b00b36235620d495adbfb06738bbd26bb62'

assert.deepEqual(Object.keys(seed).sort(), ['goals', 'nodes', 'version'])
assert.equal(seed.version, 1)

const ids = Object.keys(seed.nodes)
assert.equal(ids.length, 718)
assert.deepEqual(
  Object.keys(seed.goals),
  [
    ...Array.from({ length: 20 }, (_, index) => `chapter_${String(index + 1).padStart(2, '0')}`),
    'topic_ip_standards', 'topic_it_governance', 'topic_math_decision',
  ],
)
assert.equal(Object.keys(seed.goals).length, 23)
assert.equal(createHash('sha256').update(JSON.stringify(seed)).digest('hex'), EXPECTED_CANONICAL_SHA256)

for (const [goalId, goal] of Object.entries(seed.goals)) {
  assert.deepEqual(Object.keys(goal).sort(), ['id', 'name'])
  assert.equal(goal.id, goalId)
  assert.ok(Object.hasOwn(seed.nodes, goalId), `${goalId} must be a node`)
  assert.equal(goal.name, seed.nodes[goalId].name)
}

let edges = 0
for (const id of ids) {
  const node = seed.nodes[id]
  assert.equal(node.id, id)
  assert.ok(Object.keys(node).every(key => ALLOWED_NODE_FIELDS.has(key)), `${id} has an unexpected field`)
  assert.ok(node.name && node.summary && node.hook, `${id} needs content`)
  assert.ok(NODE_TYPES.includes(node.type), `${id} has an unknown type`)
  assert.ok(Number.isInteger(node.est_minutes) && node.est_minutes > 0, `${id} has invalid minutes`)
  assert.ok(Array.isArray(node.prerequisites), `${id} needs a prerequisite list`)
  assert.equal(new Set(node.prerequisites).size, node.prerequisites.length)
  for (const prerequisite of node.prerequisites) {
    assert.ok(Object.hasOwn(seed.nodes, prerequisite), `${id} needs missing ${prerequisite}`)
    assert.notEqual(prerequisite, id)
    edges++
  }
  if (node.glossary !== undefined) {
    assert.ok(Array.isArray(node.glossary) && node.glossary.length > 0 && node.glossary.length <= 6)
    for (const entry of node.glossary) {
      assert.deepEqual(Object.keys(entry).sort(), ['meaning', 'term'])
      assert.ok(entry.term && entry.meaning)
    }
  }
}
assert.equal(edges, 1738)
assert.equal(findCycle(seed.nodes), undefined)

const covered = closure(seed, Object.keys(seed.goals))
assert.equal(covered.size, 718)
assert.ok(ids.every(id => covered.has(id)))
assert.equal(ids.filter(id => hasPlainMath([seed.nodes[id].name, seed.nodes[id].summary, seed.nodes[id].hook].join('\n'))).length, 0)
assert.equal(ids.filter(id => !seed.nodes[id].hook).length, 0)
assert.equal(ids.filter(id => /\$[^$]+\$/.test([seed.nodes[id].name, seed.nodes[id].summary, seed.nodes[id].hook].join('\n')) && !seed.nodes[id].glossary?.length).length, 0)

// The actual graph engine builds every goal from the seed, and none of the
// content-only nodes carries a stored progress-shaped field into its output.
const library = buildLibrary(seed, 0)
assert.equal(library.goals.length, 23)
assert.equal(library.points.length, 718)
assert.equal(new Set(library.goals.flatMap(entry => entry.nodes.map(n => n.id))).size, 718)
for (const entry of library.goals) {
  assert.ok(entry.nodes.length > 0)
  assert.equal(entry.at, 0)
  assert.equal(entry.resume, undefined)
  assert.ok(entry.nodes.every(node => node.mastery === 0))
  assert.ok(entry.nodes.every(node => node.evidence === undefined && node.weak === undefined && node.reviewedAt === undefined))
}
assert.equal(Object.keys(library.suggestions).length, 0)
assert.equal(library.undo, null)

// No progress keys are baked into the sendable JSON. "evidence" can appear in
// a curriculum node id, so this scans object keys for record-shaped data
// rather than matching plain text.
for (const forbidden of ['sessionId', '"mastery"', '"reviewedAt"', '"history"', '"study"', '"recentRaises"']) {
  assert.equal(raw.includes(forbidden), false, `seed contains forbidden marker ${forbidden}`)
}
const forbiddenKeys = new Set(['mastery', 'weak', 'reviewedAt', 'history', 'study', 'sessionId', 'question', 'at', 'revision', 'recentRaises', 'mergeSuggestions', 'lastMerge', 'evidence'])
const walk = (value, at) => {
  if (!value || typeof value !== 'object') return
  for (const [key, child] of Object.entries(value)) {
    assert.equal(forbiddenKeys.has(key), false, `progress-shaped key ${at}.${key}`)
    walk(child, `${at}.${key}`)
  }
}
walk(seed, 'seed')

console.log('seed ok: 23 goals, 718 nodes, 1738 prerequisite edges, 0 initial mastery, 0 record fields, sha256 ' + EXPECTED_CANONICAL_SHA256)

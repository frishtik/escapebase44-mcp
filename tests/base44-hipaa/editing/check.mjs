// Check the published records offline. There are no requests to a running portal.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

const read = file => readFileSync(new URL(file, import.meta.url))
const results = JSON.parse(read('results.json'))
const { code, deletion, editor, liveOnAWS: live, artifacts } = results

function verifyFile(name, { bytes, sha256 }) {
  const body = read(name)
  assert.equal(body.length, bytes, name)
  assert.equal(createHash('sha256').update(body).digest('hex'), sha256, name)
}

const images = ['all-visits', 'before-publish', 'editor', 'empty', 'preview', 'video-visit']
const files = [...images.map(name => name + '.png'), 'sessions.csv']
assert.deepEqual(Object.keys(artifacts).sort(), files.sort())
for (const file of files) verifyFile(file, artifacts[file])
assert.deepEqual(Object.keys(live.publishedForms).sort(), ['V-108', 'V-109'])
for (const [name, form] of Object.entries(live.publishedForms)) {
  assert.equal(form.name, name)
  assert.equal(form.accessDenied, true)
  verifyFile('../aws/' + name + '.pdf', form)
}
assert.notEqual(live.publishedForms['V-108'].sha256, live.publishedForms['V-109'].sha256)

assert.equal(code.exportFilesCompared, 114)
assert.equal(code.filesDifferentAfterBooking, 0)
assert.equal(code.originalAndAWSAppointmentScreensIdentical, true)
assert.deepEqual(editor.changedFiles, ['src/routes/index.jsx'])
assert(code.originalCodeMatchedAfterMove.includes(editor.changedFiles[0]))
assert.equal(editor.sameScreenFileInPublishedVersion, true)
assert.equal(deletion.page, 404)
assert.equal(deletion.appRecord, 404)
assert.deepEqual(live.hosting, { mongoOnEC2: true, formsOnS3: true, emailViaSES: true })
assert.equal(results.testResourcesRemoved, true)
assert.match(editor.firstOpen, /502/)
assert(read('README.md').toString().includes('> ' + editor.request))

const { baseline, seed, edited, published } = editor.snapshots
for (const copy of [baseline, seed, edited, published]) {
  const number = copy === baseline ? 0 : 2
  assert.deepEqual(copy, {
    at: copy.at, count: number, accounts: 1, schemaCount: 2,
    previewVisits: number, appVisits: 0, attachments: 0
  })
}
assert.deepEqual(editor.filterInPreview, ['P-217'])
assert.deepEqual(editor.afterPublishInPreview, ['P-217'])
for (const snapshot of [live.beforeEdit, live.afterPublish]) {
  assert.equal(snapshot.accounts, 2)
  assert.equal(snapshot.visits, 3)
  for (const key of ['correctRoles', 'owner', 'first', 'second']) assert.equal(snapshot[key], true)
}
assert.equal(live.afterPublish.noDemo, true)
assert.equal(live.afterPublish.confirm, true)
assert.deepEqual(live.reminder, {
  messagesAfterFailedLoad: 0, oneMessageDelivered: true, visitTimeInEmail: false,
  openedUsingLinkWithoutSignIn: true, recipientInMailLog: true
})

// The recorded fields contain no quotes or commas.
const [header, ...lines] = read('sessions.csv').toString().trimEnd().split('\n')
assert.equal(header, 'startUTC,stage,engine,viewport,status,visitList,videoOnly,formsMatched')
assert.equal(lines.length, 12)
const stages = ['Base44', 'AWS before deletion', 'AWS after deletion', 'AWS after AI edit',
  ...Array(6).fill('AWS after publish'), 'Reminder attempt', 'Reminder delivered']
const combinations = new Set(['chromium', 'firefox', 'webkit'].flatMap(engine =>
  ['920x880', '375x548'].map(view => engine + ',' + view)))
const times = lines.map((line, i) => {
  const [at, stage, engine, view, ...values] = line.split(',')
  assert.equal(stage, stages[i])
  if (stage === 'AWS after publish') assert(combinations.delete(engine + ',' + view), line)
  else assert.deepEqual([engine, view], ['chromium', '920x880'])
  if (stage === 'Reminder attempt') assert.deepEqual(values, ['502', '', '', '0'])
  else assert.deepEqual(values, [
    '200', i < 2 ? 'V-108' : 'V-108 V-109', i < 4 ? '' : 'V-109', i < 2 ? '1' : '2'
  ])
  return at
})
assert.equal(combinations.size, 0)
assert.equal(live.followUpPageLoads.length, 15)
for (const load of live.followUpPageLoads) {
  assert.equal(load.status, 200)
  assert.equal(load.portal, true)
}

const sequence = [
  times[0], times[1], deletion.confirmedAt, times[2], live.beforeEdit.date,
  baseline.at, seed.at, editor.submitted, edited.at, times[3], editor.appWasUnchangedAt,
  editor.publishRequested, editor.publishedAt, published.at, ...times.slice(4),
  live.afterPublish.date, ...live.followUpPageLoads.map(load => load.at)
]
for (const [index, time] of sequence.entries()) {
  assert.equal(new Date(time).toISOString(), time)
  assert.equal(time.slice(0, 10), results.date)
  if (index) assert(time > sequence[index - 1], time)
}
console.log('Records agree. Six screenshots, two PDFs, 12 portal sessions including one 502, and 15 follow-up reads.')

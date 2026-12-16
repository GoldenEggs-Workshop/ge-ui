import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

test('P2-2: ProjectDailyPanel preserves revision draft across failed submits and only closes after version advances', () => {
  const file = path.resolve(import.meta.dirname, '../components/ProjectDailyPanel.vue')
  const src = fs.readFileSync(file, 'utf8')
  const submitBlock = src.slice(src.indexOf('function submitRevise()'), src.indexOf('watch('))
  assert.ok(!submitBlock.includes('revOpen.value = false'), 'submitRevise must NOT close dialog before async revision completes')
  assert.ok(src.includes('revDrafts'), 'ProjectDailyPanel must cache revision draft per report')
  assert.ok(src.includes('Number(updated.currentVersion) > Number(pendingRevise.version)'), 'dialog must close automatically once report currentVersion advances')
})

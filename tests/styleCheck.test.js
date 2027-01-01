import test from 'node:test'
import assert from 'node:assert/strict'
import { scanSourceForStyleDrift } from '../scripts/check-style.mjs'

test('ge-style-check accepts compliant ge-ui Vue components with zero violations', () => {
  const good = `
<template>
  <div class="ge-page-stack">
    <FilterBar>
      <FilterChips v-model="tab" :items="tabs" />
      <template #right>
        <Select v-model="role" :options="roles" inline size="sm" />
      </template>
    </FilterBar>
    <div class="ge-table-wrap">
      <table class="ge-table">
        <tbody><tr><td>ok</td></tr></tbody>
      </table>
    </div>
    <div class="ge-card ge-row-list">
      <div class="ge-row-item">row</div>
    </div>
  </div>
</template>
<style scoped>
.custom-box { border-radius: var(--ge-radius-md); }
</style>
`
  assert.deepEqual(scanSourceForStyleDrift(good, 'src/Good.vue'), [])
})

test('ge-style-check catches raw table, st-row in card, missing inline select, hardcoded radius, and pseudo-card', () => {
  const bad = `
<template>
  <PageHeader title="Test">
    <template #actions><Button>Refresh</Button></template>
  </PageHeader>
  <FilterBar>
    <Select v-model="x" :options="opts" size="sm" />
  </FilterBar>
  <SegmentedTabs v-model="t" :options="opts" />
  <div class="ge-card">
    <div class="ge-st-row-item">squashed</div>
  </div>
  <table class="my-table"><tr><td>raw</td></tr></table>
</template>
<style scoped>
.my-kpi-card {
  background: var(--ge-surface);
  border-radius: 10px;
}
</style>
`
  const violations = scanSourceForStyleDrift(bad, 'src/Bad.vue')
  const rules = new Set(violations.map((v) => v.rule))
  assert.ok(rules.has('filterbar-select-inline'))
  assert.ok(rules.has('use-items-prop'))
  assert.ok(rules.has('no-st-row-in-card'))
  assert.ok(rules.has('no-raw-table'))
  assert.ok(rules.has('no-hardcoded-radius'))
  assert.ok(rules.has('no-pseudo-card-surface'))
})

test('ge-style-check respects ge-style-check-disable-next-line suppression', () => {
  const suppressed = `
<template>
  <!-- ge-style-check-disable-next-line no-raw-table -->
  <table class="specialized"><tr><td>ok</td></tr></table>
</template>
<style scoped>
/* ge-style-check-disable-next-line no-hardcoded-radius */
.pill { border-radius: 8px; }
</style>
`
  assert.deepEqual(scanSourceForStyleDrift(suppressed, 'src/Exempt.vue'), [])
})

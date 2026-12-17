import { test } from 'node:test'
import assert from 'node:assert/strict'
import { filterCommandItems, groupCommandItems } from '../utils/commandPalette.js'

const ITEMS = [
  { id: 'p1', label: '星穹计划', subtitle: '研发管线 · 开发中', group: '项目', keywords: 'indie alpha', badge: '开发中' },
  { id: 'p2', label: '模组工具箱', subtitle: '扩展管线 · 测试中', group: '项目', keywords: 'mod tool', badge: '测试中' },
  { id: 'nav1', label: '管线配置', subtitle: '自定义阶段与插件', group: '页面', keywords: 'pipeline admin' },
  { id: 'plat1', label: '工作台门户', subtitle: 'portal.example.com', group: '平台', keywords: 'workspace portal', external: true },
]

test('filterCommandItems ranks prefix matches ahead of substring and keyword matches', () => {
  const all = filterCommandItems(ITEMS, '')
  assert.equal(all.length, 4)

  const byPrefix = filterCommandItems(ITEMS, '星穹')
  assert.deepEqual(byPrefix.map((x) => x.id), ['p1'])

  const multiToken = filterCommandItems(ITEMS, '研发 alpha')
  assert.deepEqual(multiToken.map((x) => x.id), ['p1'])

  const byKeyword = filterCommandItems(ITEMS, 'workspace')
  assert.deepEqual(byKeyword.map((x) => x.id), ['plat1'])

  assert.deepEqual(filterCommandItems(ITEMS, '不存在的词'), [])
})

test('groupCommandItems preserves group order and merges items by group', () => {
  const groups = groupCommandItems(ITEMS)
  assert.deepEqual(groups.map((g) => [g.name, g.items.length]), [
    ['项目', 2],
    ['页面', 1],
    ['平台', 1],
  ])
})

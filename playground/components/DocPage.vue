<script setup>
import { computed, ref } from 'vue'
import { toast } from '../../index.js'
import { getPrevNext } from '../nav.js'

const props = defineProps({
  item: { type: Object, required: true },
})

const emit = defineEmits(['navigate'])

const copied = ref(false)
let copyTimer = null

const importLine = computed(() => {
  const names = props.item?.importNames
  if (!Array.isArray(names) || !names.length) return ''
  return `import { ${names.join(', ')} } from '@goldeneggs/ui'`
})

const pager = computed(() => getPrevNext(props.item?.id))

async function copyImport() {
  if (!importLine.value) return
  try {
    await navigator.clipboard.writeText(importLine.value)
    copied.value = true
    clearTimeout(copyTimer)
    copyTimer = setTimeout(() => { copied.value = false }, 1500)
    toast('导入语句已复制', 'success')
  } catch {
    toast('复制失败', 'error')
  }
}
</script>

<template>
  <article class="m3-page-stack doc-page">
    <header class="doc-page-head">
      <div class="doc-page-kicker">{{ item.groupLabel }}</div>
      <h1 class="doc-page-title">{{ item.title }}</h1>
      <p v-if="item.subtitle" class="doc-page-sub">{{ item.subtitle }}</p>
      <div v-if="importLine" class="doc-import-row">
        <button type="button" class="ge-copy-pill doc-import-pill" @click="copyImport">
          <span>{{ importLine }}</span>
          <span class="ms sm" aria-hidden="true">{{ copied ? 'check' : 'content_copy' }}</span>
        </button>
      </div>
    </header>

    <div class="m3-page-stack doc-page-body">
      <slot />
    </div>

    <nav class="doc-pager" aria-label="文档翻页">
      <button
        v-if="pager.prev"
        type="button"
        class="doc-pager-btn is-prev"
        @click="emit('navigate', pager.prev.id)"
      >
        <span class="doc-pager-hint">上一节</span>
        <strong class="doc-pager-label">
          <span class="ms sm" aria-hidden="true">arrow_back</span>
          <span>{{ pager.prev.title }}</span>
        </strong>
      </button>
      <span v-else />

      <button
        v-if="pager.next"
        type="button"
        class="doc-pager-btn is-next"
        @click="emit('navigate', pager.next.id)"
      >
        <span class="doc-pager-hint">下一节</span>
        <strong class="doc-pager-label">
          <span>{{ pager.next.title }}</span>
          <span class="ms sm" aria-hidden="true">arrow_forward</span>
        </strong>
      </button>
    </nav>
  </article>
</template>

<style scoped>
.doc-page {
  min-width: 0;
}

.doc-page-head {
  padding-bottom: 18px;
  border-bottom: 1px solid var(--ss-line);
}

.doc-page-kicker {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--md-sys-color-on-surface-variant);
  margin-bottom: 6px;
}

.doc-page-title {
  margin: 0;
  font-size: 26px;
  font-weight: 650;
  letter-spacing: -0.025em;
  line-height: 1.25;
  color: var(--md-sys-color-on-surface);
}

.doc-page-sub {
  margin: 8px 0 0;
  font-size: 14px;
  line-height: 1.6;
  color: var(--md-sys-color-on-surface-variant);
}

.doc-import-row {
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.doc-import-pill {
  padding: 4px 10px;
  font-size: 12px;
  max-width: 100%;
  overflow-x: auto;
}

.doc-page-body {
  min-width: 0;
}

.doc-pager {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 12px;
  padding-top: 20px;
  border-top: 1px solid var(--ss-line);
}

.doc-pager-btn {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 16px;
  border-radius: var(--ss-radius-md);
  border: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface-container-lowest);
  color: inherit;
  font: inherit;
  cursor: pointer;
  transition: border-color 0.14s ease, background-color 0.14s ease;
}

.doc-pager-btn:hover {
  border-color: var(--ss-line-strong);
  background: var(--md-sys-color-surface-container-low);
}

.doc-pager-btn.is-prev {
  align-items: flex-start;
  text-align: left;
}

.doc-pager-btn.is-next {
  align-items: flex-end;
  text-align: right;
}

.doc-pager-hint {
  font-size: 11.5px;
  color: var(--md-sys-color-on-surface-faint);
}

.doc-pager-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--md-sys-color-on-surface);
}

@media (max-width: 600px) {
  .doc-pager {
    grid-template-columns: 1fr;
  }
}
</style>

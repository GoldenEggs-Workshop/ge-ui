<script setup>
import { ref } from 'vue'
import { toast } from '../../index.js'

const props = defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  code: { type: String, default: '' },
  defaultOpen: { type: Boolean, default: false },
  padded: { type: Boolean, default: true },
  surface: { type: String, default: 'default' }, // 'default' | 'subtle' | 'stage'
})

const showCode = ref(props.defaultOpen)
const copied = ref(false)
let copyTimer = null

async function copyCode() {
  if (!props.code) return
  try {
    await navigator.clipboard.writeText(props.code.trim())
    copied.value = true
    clearTimeout(copyTimer)
    copyTimer = setTimeout(() => { copied.value = false }, 1600)
    toast('示例源码已复制', 'success')
  } catch {
    toast('复制失败，请手动选中代码复制', 'error')
  }
}
</script>

<template>
  <section class="doc-demo">
    <header class="doc-demo-head">
      <div class="doc-demo-meta">
        <h3 class="doc-demo-title">{{ title }}</h3>
        <p v-if="description" class="doc-demo-desc">{{ description }}</p>
      </div>
      <div v-if="$slots.controls" class="doc-demo-controls">
        <slot name="controls" />
      </div>
    </header>

    <div
      class="doc-demo-canvas"
      :class="[
        `surface-${surface}`,
        { 'no-pad': !padded },
      ]"
    >
      <slot />
    </div>

    <footer v-if="code" class="doc-demo-bar">
      <button
        type="button"
        class="doc-demo-btn"
        :aria-expanded="showCode"
        @click="showCode = !showCode"
      >
        <span class="ms sm" aria-hidden="true">code</span>
        <span>{{ showCode ? '收起代码' : '查看代码' }}</span>
      </button>
      <button type="button" class="doc-demo-btn" @click="copyCode">
        <span class="ms sm" aria-hidden="true">{{ copied ? 'check' : 'content_copy' }}</span>
        <span>{{ copied ? '已复制' : '复制代码' }}</span>
      </button>
    </footer>

    <div v-if="code && showCode" class="doc-demo-code">
      <pre><code>{{ code.trim() }}</code></pre>
    </div>
  </section>
</template>

<style scoped>
.doc-demo {
  border: 1px solid var(--ss-line);
  border-radius: var(--ss-radius-lg);
  background: var(--md-sys-color-surface-container-lowest);
  overflow: hidden;
  min-width: 0;
}

.doc-demo-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 14px 18px;
  border-bottom: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface-container-low);
}

.doc-demo-meta {
  min-width: 0;
  flex: 1;
}

.doc-demo-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
  color: var(--md-sys-color-on-surface);
}

.doc-demo-desc {
  margin: 3px 0 0;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--md-sys-color-on-surface-variant);
}

.doc-demo-controls {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.doc-demo-canvas {
  padding: 22px 20px;
  background: var(--md-sys-color-surface);
  min-width: 0;
}

.doc-demo-canvas.surface-subtle {
  background: var(--md-sys-color-surface-container-low);
}

.doc-demo-canvas.surface-stage {
  background:
    radial-gradient(circle, var(--ss-line) 1px, transparent 1px) 0 0 / 16px 16px,
    var(--md-sys-color-surface-container-low);
}

.doc-demo-canvas.no-pad {
  padding: 0;
}

.doc-demo-bar {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  padding: 6px 10px;
  border-top: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface-container-low);
}

.doc-demo-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 28px;
  padding: 0 10px;
  border: 0;
  border-radius: var(--ss-radius-sm);
  background: transparent;
  color: var(--md-sys-color-on-surface-variant);
  font: inherit;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.14s ease, color 0.14s ease;
}

.doc-demo-btn:hover {
  background: var(--ss-hover);
  color: var(--md-sys-color-on-surface);
}

.doc-demo-code {
  border-top: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface-container);
  overflow-x: auto;
}

.doc-demo-code pre {
  margin: 0;
  padding: 14px 18px;
  font-family: var(--ss-mono);
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--md-sys-color-on-surface);
  tab-size: 2;
}
</style>

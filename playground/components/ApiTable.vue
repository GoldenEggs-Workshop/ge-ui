<script setup>
defineProps({
  title: { type: String, default: 'API 参考' },
  kind: { type: String, default: 'props' }, // 'props' | 'events' | 'slots' | 'functions'
  rows: { type: Array, required: true },
})
</script>

<template>
  <section class="doc-api">
    <h3 v-if="title" class="doc-api-title">{{ title }}</h3>
    <div class="m3-table-wrap doc-api-wrap">
      <table class="m3-table doc-api-table">
        <thead>
          <tr v-if="kind === 'props'">
            <th style="width: 170px">属性</th>
            <th style="width: 220px">类型</th>
            <th style="width: 120px">默认值</th>
            <th>说明</th>
          </tr>
          <tr v-else-if="kind === 'events'">
            <th style="width: 180px">事件</th>
            <th style="width: 240px">回调参数</th>
            <th>说明</th>
          </tr>
          <tr v-else-if="kind === 'slots'">
            <th style="width: 180px">插槽名</th>
            <th>说明</th>
          </tr>
          <tr v-else>
            <th style="width: 230px">导出函数 / 状态</th>
            <th style="width: 240px">签名</th>
            <th>说明</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, idx) in rows" :key="row.name || idx">
            <td><code class="doc-code-inline">{{ row.name }}</code></td>
            <td v-if="kind === 'props'">
              <code class="doc-code-type">{{ row.type }}</code>
            </td>
            <td v-if="kind === 'props'">
              <code v-if="row.default !== undefined && row.default !== ''" class="doc-code-def">{{ row.default }}</code>
              <span v-else class="doc-muted">—</span>
            </td>
            <td v-if="kind === 'events' || kind === 'functions'">
              <code class="doc-code-type">{{ row.params || row.signature || '—' }}</code>
            </td>
            <td class="doc-api-desc">{{ row.desc }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.doc-api {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.doc-api-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--md-sys-color-on-surface);
}

.doc-api-wrap {
  border-radius: var(--ss-radius-md);
}

.doc-api-table {
  font-size: 13px;
}

.doc-api-table th {
  font-size: 12px;
  white-space: nowrap;
}

.doc-api-table td {
  vertical-align: top;
  line-height: 1.55;
}

.doc-code-inline {
  font-family: var(--ss-mono);
  font-size: 12px;
  font-weight: 600;
  color: var(--md-sys-color-on-surface);
  white-space: nowrap;
}

.doc-code-type {
  font-family: var(--ss-mono);
  font-size: 12px;
  color: var(--md-sys-color-info);
  word-break: break-word;
}

.doc-code-def {
  font-family: var(--ss-mono);
  font-size: 12px;
  padding: 1px 6px;
  border-radius: 4px;
  background: var(--md-sys-color-surface-container);
  color: var(--md-sys-color-on-surface-variant);
}

.doc-api-desc {
  color: var(--md-sys-color-on-surface-variant);
}

.doc-muted {
  color: var(--md-sys-color-on-surface-faint);
}
</style>

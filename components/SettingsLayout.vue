<script setup>
const props = defineProps({
  sections: { type: Array, required: true },
  modelValue: { type: String, default: '' },
  mobileDetail: { type: Boolean, default: false },
  backLabel: { type: String, default: '返回设置分类' },
  navLabel: { type: String, default: '设置分类' },
  navWidth: { type: String, default: '200px' },
})

const emit = defineEmits(['update:modelValue', 'update:mobileDetail', 'select'])

function chooseDesktop(id) {
  if (!id) return
  emit('update:modelValue', id)
  emit('select', id)
}

function chooseMobile(id) {
  if (!id) return
  emit('update:modelValue', id)
  emit('update:mobileDetail', true)
  emit('select', id)
}

function backToMobileList() {
  emit('update:mobileDetail', false)
}
</script>

<template>
  <div
    class="ge-st-layout"
    :class="{ 'is-mobile-detail': mobileDetail }"
    :style="{ '--ge-st-nav-w': navWidth }"
  >
    <!-- Desktop left section navigation -->
    <nav class="ge-st-nav" :aria-label="navLabel">
      <button
        v-for="s in sections"
        :key="s.id"
        type="button"
        class="ge-st-nav-item"
        :class="{
          active: modelValue === s.id,
          'is-danger': Boolean(s.danger),
        }"
        :aria-current="modelValue === s.id ? 'page' : undefined"
        @click="chooseDesktop(s.id)"
      >
        <span class="ge-st-nav-label">{{ s.label }}</span>
        <span
          v-if="s.conflict || s.dirty"
          class="ge-st-dot"
          :class="s.conflict ? 'is-conflict' : 'is-dirty'"
          :title="s.conflict ? '存在更新冲突' : '有未保存的修改'"
          aria-hidden="true"
        />
      </button>
    </nav>

    <!-- Mobile category summary list -->
    <div class="ge-st-mobile-list" role="list" :aria-label="navLabel">
      <button
        v-for="s in sections"
        :key="`m-${s.id}`"
        type="button"
        role="listitem"
        class="ge-st-mobile-row"
        :class="{ 'is-danger': Boolean(s.danger) }"
        @click="chooseMobile(s.id)"
      >
        <span class="ge-st-mobile-left">
          <span class="ge-st-mobile-label">{{ s.label }}</span>
          <span
            v-if="s.conflict || s.dirty"
            class="ge-st-dot"
            :class="s.conflict ? 'is-conflict' : 'is-dirty'"
            :title="s.conflict ? '存在更新冲突' : '有未保存的修改'"
            aria-hidden="true"
          />
        </span>
        <span class="ge-st-mobile-right">
          <span v-if="s.summary" class="ge-st-mobile-sum">{{ s.summary }}</span>
          <span class="ms sm ge-st-mobile-arrow" aria-hidden="true">chevron_right</span>
        </span>
      </button>
    </div>

    <!-- Full-width right content pane (left divider on desktop, drill-in on mobile) -->
    <div class="ge-st-pane">
      <button
        type="button"
        class="ge-st-mobile-back"
        @click="backToMobileList"
      >
        <span class="ms sm" aria-hidden="true">arrow_back</span>
        <span>{{ backLabel }}</span>
      </button>
      <slot />
    </div>
  </div>
</template>

<style scoped>
.ge-st-layout {
  display: grid;
  grid-template-columns: var(--ge-st-nav-w, 200px) minmax(0, 1fr);
  gap: 0;
  width: 100%;
  min-width: 0;
  align-items: start;
}

.ge-st-nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding-right: 20px;
  position: sticky;
  top: 72px;
  min-width: 0;
}

.ge-st-nav-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  min-height: 36px;
  padding: 7px 12px;
  border: 0;
  border-radius: var(--ss-radius-md, 10px);
  background: transparent;
  color: var(--md-sys-color-on-surface-variant);
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1.35;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.14s ease, color 0.14s ease;
}

.ge-st-nav-item:hover {
  background: var(--md-sys-color-surface-container-low);
  color: var(--md-sys-color-on-surface);
}

.ge-st-nav-item.active {
  background: var(--md-sys-color-surface-container-high);
  color: var(--md-sys-color-on-surface);
  font-weight: 600;
}

.ge-st-nav-item.is-danger:not(.active) {
  color: var(--md-sys-color-on-surface-variant);
}

.ge-st-nav-item:focus-visible {
  outline: 2px solid var(--md-sys-color-primary);
  outline-offset: -2px;
}

.ge-st-nav-label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ge-st-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex: none;
}

.ge-st-dot.is-dirty {
  background: var(--md-sys-color-warning, #b45309);
}

.ge-st-dot.is-conflict {
  background: var(--md-sys-color-error, #b91c1c);
}

.ge-st-pane {
  width: 100%;
  min-width: 0;
  border-left: 1px solid var(--ss-line);
  padding: 2px 0 12px 32px;
}

.ge-st-mobile-list,
.ge-st-mobile-back {
  display: none;
}

@media (max-width: 768px) {
  .ge-st-layout {
    display: block;
  }

  .ge-st-nav {
    display: none;
  }

  .ge-st-mobile-list {
    display: flex;
    flex-direction: column;
    border-top: 1px solid var(--ss-line);
  }

  .ge-st-layout.is-mobile-detail .ge-st-mobile-list {
    display: none;
  }

  .ge-st-mobile-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    width: 100%;
    min-height: 52px;
    padding: 13px 2px;
    border: 0;
    border-bottom: 1px solid var(--ss-line);
    background: transparent;
    color: var(--md-sys-color-on-surface);
    font-family: inherit;
    text-align: left;
    cursor: pointer;
  }

  .ge-st-mobile-row:active {
    background: var(--md-sys-color-surface-container-low);
  }

  .ge-st-mobile-left {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    flex: none;
  }

  .ge-st-mobile-label {
    font-size: 14.5px;
    font-weight: 500;
  }

  .ge-st-mobile-right {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-width: 0;
    justify-content: flex-end;
    color: var(--md-sys-color-on-surface-variant);
  }

  .ge-st-mobile-sum {
    font-size: 13px;
    color: var(--md-sys-color-on-surface-variant);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 190px;
  }

  .ge-st-mobile-arrow {
    color: var(--md-sys-color-on-surface-faint);
    flex: none;
  }

  .ge-st-pane {
    display: none;
    border-left: none;
    padding: 0 0 12px;
  }

  .ge-st-layout.is-mobile-detail .ge-st-pane {
    display: block;
  }

  .ge-st-mobile-back {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin: 0 0 14px;
    padding: 4px 2px;
    border: 0;
    background: transparent;
    color: var(--md-sys-color-on-surface-variant);
    font-family: inherit;
    font-size: 13.5px;
    font-weight: 500;
    cursor: pointer;
  }

  .ge-st-mobile-back:hover {
    color: var(--md-sys-color-on-surface);
  }
}
</style>

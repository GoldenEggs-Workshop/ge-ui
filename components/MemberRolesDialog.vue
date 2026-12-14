<script setup>
import { computed, ref } from 'vue'
import M3Dialog from './M3Dialog.vue'
import M3Select from './M3Select.vue'
import SearchInput from './SearchInput.vue'
import EmptyState from './EmptyState.vue'
import StatusBadge from './StatusBadge.vue'

const props = defineProps({
  title: { type: String, default: '成员权限' },
  description: { type: String, default: '' },
  users: { type: Array, default: () => [] },
  roleOptions: { type: Array, default: () => [] },
  currentUserId: { type: String, default: '' },
  loading: { type: Boolean, default: false },
  savingId: { type: String, default: '' },
  width: { type: String, default: '540px' },
  searchPlaceholder: { type: String, default: '搜索成员姓名…' },
})

const emit = defineEmits(['close', 'change-role'])

const query = ref('')
const roleFilter = ref('all')

const filterOptions = computed(() => [
  { value: 'all', label: '全部角色' },
  ...props.roleOptions.map((o) => (typeof o === 'object' ? o : { value: o, label: String(o) })),
])

const roleLabelMap = computed(() => {
  const map = new Map()
  for (const o of props.roleOptions) {
    if (o && typeof o === 'object') map.set(o.value, o.label || String(o.value))
  }
  return map
})

const filteredUsers = computed(() => {
  const q = query.value.trim().toLowerCase()
  return props.users.filter((u) => {
    if (roleFilter.value !== 'all' && u.role !== roleFilter.value) return false
    if (q) {
      const hay = `${u.name || ''} ${u.id || ''} ${roleLabelMap.value.get(u.role) || ''}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
})

function isRowDisabled(u) {
  return Boolean(
    props.savingId === u.id ||
      u.isSuperAdmin ||
      (props.currentUserId && u.id === props.currentUserId),
  )
}
</script>

<template>
  <M3Dialog :width="width" @close="emit('close')">
    <template #title>
      <span class="ge-roles-title">
        <span>{{ title }}</span>
        <span v-if="!loading" class="ge-roles-cnt mono-num">{{ filteredUsers.length }}/{{ users.length }}</span>
      </span>
    </template>

    <p v-if="description" class="ge-roles-desc">{{ description }}</p>

    <div v-if="!loading && users.length" class="ge-roles-filter">
      <SearchInput
        v-model="query"
        class="ge-roles-search"
        :placeholder="searchPlaceholder"
        aria-label="搜索成员"
      />
      <M3Select v-model="roleFilter" :options="filterOptions" size="sm" inline aria-label="按角色筛选" />
    </div>

    <div v-if="loading" class="ge-roles-loading">加载成员列表…</div>
    <EmptyState v-else-if="!filteredUsers.length" icon="group" :title="users.length ? '没有匹配的成员' : '暂无成员'" compact />
    <div v-else class="ge-roles-list">
      <div v-for="u in filteredUsers" :key="u.id" class="ge-role-row">
        <div class="ge-role-user">
          <img v-if="u.avatar" :src="u.avatar" referrerpolicy="no-referrer" class="ge-role-ava" alt="" />
          <span v-else class="ge-role-ava ph">{{ (u.name || '?').slice(0, 1) }}</span>
          <div class="ge-role-meta">
            <div class="ge-role-name-row">
              <span class="ge-role-name">{{ u.name || u.id }}</span>
              <StatusBadge v-if="currentUserId && u.id === currentUserId" tone="neutral" size="sm">本人</StatusBadge>
              <StatusBadge v-if="u.isSuperAdmin" tone="accent" size="sm">超管</StatusBadge>
              <StatusBadge v-else-if="u.status === 'disabled'" tone="error" size="sm">已停用</StatusBadge>
            </div>
            <div v-if="u.metaText" class="ge-role-sub mono-num">{{ u.metaText }}</div>
          </div>
        </div>

        <div class="ge-role-sel">
          <M3Select
            :model-value="u.role"
            :options="roleOptions"
            size="sm"
            :disabled="isRowDisabled(u)"
            :aria-label="`${u.name || u.id} 的角色`"
            @update:model-value="emit('change-role', u, $event)"
          />
        </div>
      </div>
    </div>

    <template #foot>
      <button type="button" class="m3-btn tonal sm" @click="emit('close')">关闭</button>
    </template>
  </M3Dialog>
</template>

<style scoped>
.ge-roles-title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.ge-roles-cnt {
  font-size: 11.5px;
  font-weight: 600;
  padding: 1px 7px;
  border-radius: var(--ss-radius-pill);
  background: var(--md-sys-color-surface-container-high);
  color: var(--md-sys-color-on-surface-variant);
}
.ge-roles-desc {
  margin: 0 0 12px;
  font-size: 12.5px;
  color: var(--md-sys-color-on-surface-variant);
}
.ge-roles-filter {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}
.ge-roles-search {
  flex: 1;
  min-width: 0;
}
.ge-roles-loading {
  padding: 28px 0;
  text-align: center;
  font-size: 13px;
  color: var(--md-sys-color-on-surface-variant);
}
.ge-roles-list {
  display: flex;
  flex-direction: column;
  margin: 0 -10px;
}
.ge-role-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 9px 10px;
  border-radius: var(--ss-radius-md);
}
.ge-role-row:hover {
  background: var(--ss-hover);
}
.ge-role-row + .ge-role-row {
  border-top: 1px solid var(--ss-line);
}
.ge-role-user {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  flex: 1;
}
.ge-role-ava {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  object-fit: cover;
  flex: none;
  box-shadow: 0 0 0 1px var(--ss-line);
}
.ge-role-ava.ph {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  background: var(--md-sys-color-surface-container-high);
  color: var(--md-sys-color-on-surface);
}
.ge-role-meta {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.ge-role-name-row {
  display: flex;
  align-items: center;
  gap: 6px;
}
.ge-role-name {
  font-size: 13.5px;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ge-role-sub {
  font-size: 11.5px;
  color: var(--md-sys-color-on-surface-faint);
}
.ge-role-sel {
  width: 132px;
  flex: none;
}
</style>

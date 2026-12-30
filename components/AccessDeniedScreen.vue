<script setup>
import { computed } from 'vue'
import Avatar from './Avatar.vue'
import BrandLogo from './BrandLogo.vue'
import { useLocale } from '../utils/locale.js'
import { sanitizeHref } from '../utils/url.js'

const props = defineProps({
  logo: { type: String, default: 'grid' },
  title: { type: String, default: '' },
  message: { type: String, default: undefined },
  user: { type: Object, default: null },
  platforms: { type: Array, default: () => [] },
  accountUrl: { type: String, default: '' },
  accountLabel: { type: String, default: '' },
  logoutLabel: { type: String, default: '' },
  showLogout: { type: Boolean, default: true },
})

const emit = defineEmits(['logout', 'select-platform'])
const locale = useLocale()

const resolvedTitle = computed(() => props.title || locale.value.accessDenied.title)
const resolvedMessage = computed(() =>
  props.message !== undefined ? props.message : locale.value.accessDenied.message,
)
const resolvedAccountLabel = computed(() => props.accountLabel || locale.value.accessDenied.accountLabel)
const resolvedLogoutLabel = computed(() => props.logoutLabel || locale.value.accessDenied.logoutLabel)
const safeAccountUrl = computed(() => sanitizeHref(props.accountUrl))
const normalizedPlatforms = computed(() =>
  (props.platforms || []).map((item) => ({
    item,
    safeUrl: sanitizeHref(item?.url || ''),
  })),
)
</script>

<template>
  <main class="ge-deny-wrap">
    <section class="ge-card ge-deny-card" :aria-label="resolvedTitle">
      <div class="ge-deny-head">
        <div class="ge-deny-mark">
          <slot name="logo" :size="34">
            <BrandLogo :variant="logo" :size="34" />
          </slot>
        </div>
        <h1 class="ge-deny-title">{{ resolvedTitle }}</h1>
        <p v-if="resolvedMessage" class="ge-deny-msg">{{ resolvedMessage }}</p>
      </div>

      <div v-if="user?.name" class="ge-deny-user">
        <Avatar :src="user.avatar" :name="user.name" :size="22" />
        <span class="ge-deny-uname">{{ user.name }}</span>
      </div>

      <div v-if="normalizedPlatforms.length" class="ge-deny-list">
        <component
          :is="entry.safeUrl ? 'a' : 'button'"
          v-for="entry in normalizedPlatforms"
          :key="entry.item.key"
          :href="entry.safeUrl || undefined"
          :type="entry.safeUrl ? undefined : 'button'"
          class="ge-deny-plat"
          @click="emit('select-platform', entry.item)"
        >
          <span class="ge-deny-plat-ico">
            <BrandLogo v-if="entry.item.logo" :variant="entry.item.logo" :size="22" />
            <span v-else class="ms">{{ entry.item.icon || 'workspaces' }}</span>
          </span>
          <span class="ge-deny-plat-meta">
            <span class="ge-deny-plat-name">{{ entry.item.name }}</span>
            <span v-if="entry.item.desc" class="ge-deny-plat-desc">{{ entry.item.desc }}</span>
          </span>
          <span class="ms ge-deny-plat-go" aria-hidden="true">arrow_outward</span>
        </component>
      </div>

      <slot />

      <div class="ge-deny-actions">
        <a v-if="safeAccountUrl" :href="safeAccountUrl" class="ge-btn filled ge-deny-btn">
          <span class="ms sm" aria-hidden="true">manage_accounts</span>
          <span>{{ resolvedAccountLabel }}</span>
        </a>
        <button
          v-if="showLogout"
          type="button"
          class="ge-btn outlined ge-deny-btn"
          @click="emit('logout')"
        >
          <span class="ms sm" aria-hidden="true">logout</span>
          <span>{{ resolvedLogoutLabel }}</span>
        </button>
      </div>
    </section>
  </main>
</template>

<style scoped>
.ge-deny-wrap {
  min-height: 100dvh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 18px;
  background: var(--ge-surface-low);
}
.ge-deny-card {
  width: 100%;
  max-width: 420px;
  padding: 30px 26px 26px;
  border-radius: var(--ge-radius-xl);
  background: var(--ge-surface-raised);
  box-shadow: var(--ge-shadow-lift);
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.ge-deny-head {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 8px;
}
.ge-deny-mark {
  width: 52px;
  height: 52px;
  border-radius: var(--ge-radius-lg);
  background: var(--ge-surface);
  border: 1px solid var(--ge-border);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 2px;
}
.ge-deny-title {
  margin: 0;
  font-size: 19px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.02em;
  color: var(--ge-fg);
}
.ge-deny-msg {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.5;
  color: var(--ge-fg-muted);
}
.ge-deny-user {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 6px 12px 6px 6px;
  border-radius: var(--ge-radius-pill);
  background: var(--ge-surface);
  border: 1px solid var(--ge-border);
  align-self: center;
}
.ge-deny-uname {
  font-size: 13px;
  font-weight: 500;
  color: var(--ge-fg);
}
.ge-deny-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.ge-deny-plat {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 13px;
  border-radius: var(--ge-radius-lg);
  border: 1px solid var(--ge-border);
  background: var(--ge-surface-lowest);
  color: var(--ge-fg);
  font: inherit;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
  transition: background-color 0.16s ease, border-color 0.16s ease;
}
.ge-deny-plat:hover {
  background: var(--ge-surface);
  border-color: var(--ge-border-strong);
}
.ge-deny-plat-ico {
  width: 36px;
  height: 36px;
  border-radius: var(--ge-radius-md);
  border: 1px solid var(--ge-border);
  background: var(--ge-bg);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}
.ge-deny-plat-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.ge-deny-plat-name {
  font-size: 13.5px;
  font-weight: 600;
}
.ge-deny-plat-desc {
  font-size: 12px;
  color: var(--ge-fg-muted);
}
.ge-deny-plat-go {
  font-size: 17px;
  color: var(--ge-fg-faint);
}
.ge-deny-actions {
  display: flex;
  gap: 8px;
}
.ge-deny-btn {
  flex: 1;
  height: 40px;
}
</style>

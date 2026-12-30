<script setup>
import { computed } from 'vue'
import BrandLogo from './BrandLogo.vue'
import { useLocale } from '../utils/locale.js'
import { sanitizeHref } from '../utils/url.js'

const props = defineProps({
  logo: { type: String, default: 'grid' },
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  actionLabel: { type: String, default: '' },
  actionHref: { type: String, default: '/api/auth/login' },
  actionIcon: { type: String, default: 'login' },
  error: { type: String, default: '' },
})

const emit = defineEmits(['action'])
const locale = useLocale()
const resolvedActionLabel = computed(() => props.actionLabel || locale.value.login.actionLabel)
const safeActionHref = computed(() => sanitizeHref(props.actionHref))
</script>

<template>
  <main class="ge-login-wrap">
    <section class="ge-card ge-login-card" :aria-label="title">
      <div class="ge-login-head">
        <div class="ge-login-mark">
          <slot name="logo" :size="36">
            <BrandLogo :variant="logo" :size="36" />
          </slot>
        </div>
        <h1 class="ge-login-title">{{ title }}</h1>
        <p v-if="subtitle" class="ge-login-sub">{{ subtitle }}</p>
      </div>

      <slot />

      <p v-if="error" class="ge-login-error" role="alert">
        <span class="ms ge-login-err-ico" aria-hidden="true">error</span>
        <span>{{ error }}</span>
      </p>

      <a
        v-if="safeActionHref"
        class="ge-btn filled ge-login-btn"
        :href="safeActionHref"
        @click="emit('action')"
      >
        <span v-if="actionIcon" class="ms" aria-hidden="true">{{ actionIcon || 'login' }}</span>
        <span>{{ resolvedActionLabel }}</span>
      </a>
      <button
        v-else
        type="button"
        class="ge-btn filled ge-login-btn"
        @click="emit('action')"
      >
        <span v-if="actionIcon" class="ms" aria-hidden="true">{{ actionIcon || 'login' }}</span>
        <span>{{ resolvedActionLabel }}</span>
      </button>
    </section>
  </main>
</template>

<style scoped>
.ge-login-wrap {
  min-height: 100dvh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 18px;
  background: var(--ge-surface-low);
}
.ge-login-card {
  width: 100%;
  max-width: 396px;
  padding: 32px 28px 28px;
  border-radius: var(--ge-radius-xl);
  background: var(--ge-surface-raised);
  box-shadow: var(--ge-shadow-lift);
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.ge-login-head {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 8px;
}
.ge-login-mark {
  width: 56px;
  height: 56px;
  border-radius: var(--ge-radius-lg);
  background: var(--ge-surface);
  border: 1px solid var(--ge-border);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
}
.ge-login-title {
  margin: 0;
  font-size: 21px;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.02em;
  color: var(--ge-fg);
}
.ge-login-sub {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.45;
  color: var(--ge-fg-muted);
}
.ge-login-error {
  margin: 0;
  padding: 10px 12px;
  border-radius: var(--ge-radius-md);
  background: var(--ge-error-soft);
  border: 1px solid color-mix(in srgb, var(--ge-error) 24%, transparent);
  color: var(--ge-error);
  font-size: 13px;
  line-height: 1.45;
  display: flex;
  align-items: flex-start;
  gap: 8px;
}
.ge-login-err-ico {
  font-size: 18px;
  flex: none;
  margin-top: 1px;
}
.ge-login-btn {
  width: 100%;
  height: 44px;
  font-size: 14.5px;
  font-weight: 600;
}
</style>

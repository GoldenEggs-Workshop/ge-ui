<script setup>
import BrandLogo from './BrandLogo.vue'

defineProps({
  logo: { type: String, default: 'grid' },
  title: { type: String, default: '暂无访问权限' },
  message: { type: String, default: '当前账号尚未开通本平台权限，请联系管理员处理。' },
  user: { type: Object, default: null },
  platforms: { type: Array, default: () => [] },
  accountUrl: { type: String, default: '' },
  accountLabel: { type: String, default: '账号中心' },
  showLogout: { type: Boolean, default: true },
})

const emit = defineEmits(['logout', 'select-platform'])
</script>

<template>
  <main class="ge-deny-wrap">
    <section class="m3-card ge-deny-card" aria-label="访问受限">
      <div class="ge-deny-head">
        <div class="ge-deny-mark">
          <BrandLogo :variant="logo" :size="34" />
        </div>
        <h1 class="ge-deny-title">{{ title }}</h1>
        <p v-if="message" class="ge-deny-msg">{{ message }}</p>
      </div>

      <div v-if="user?.name" class="ge-deny-user">
        <img v-if="user.avatar" :src="user.avatar" referrerpolicy="no-referrer" alt="" class="ge-deny-avatar" />
        <span v-else class="ge-deny-avatar">{{ user.name.slice(0, 1) }}</span>
        <span class="ge-deny-uname">{{ user.name }}</span>
      </div>

      <div v-if="platforms.length" class="ge-deny-list">
        <a
          v-for="item in platforms"
          :key="item.key"
          :href="item.url"
          class="ge-deny-plat"
          @click="emit('select-platform', item)"
        >
          <span class="ge-deny-plat-ico">
            <BrandLogo v-if="item.logo" :variant="item.logo" :size="22" />
            <span v-else class="ms">{{ item.icon || 'workspaces' }}</span>
          </span>
          <span class="ge-deny-plat-meta">
            <span class="ge-deny-plat-name">{{ item.name }}</span>
            <span v-if="item.desc" class="ge-deny-plat-desc">{{ item.desc }}</span>
          </span>
          <span class="ms ge-deny-plat-go" aria-hidden="true">arrow_outward</span>
        </a>
      </div>

      <slot />

      <div class="ge-deny-actions">
        <a v-if="accountUrl" :href="accountUrl" class="m3-btn filled ge-deny-btn">
          <span class="ms sm" aria-hidden="true">manage_accounts</span>
          <span>{{ accountLabel }}</span>
        </a>
        <button
          v-if="showLogout"
          type="button"
          class="m3-btn outlined ge-deny-btn"
          @click="emit('logout')"
        >
          <span class="ms sm" aria-hidden="true">logout</span>
          <span>退出登录</span>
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
  background: var(--md-sys-color-surface-container-low);
}
.ge-deny-card {
  width: 100%;
  max-width: 420px;
  padding: 30px 26px 26px;
  border-radius: var(--ss-radius-xl);
  background: var(--ss-raised);
  box-shadow: var(--ss-shadow-lift);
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
  border-radius: var(--ss-radius-lg);
  background: var(--md-sys-color-surface-container);
  border: 1px solid var(--ss-line);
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
}
.ge-deny-msg {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.5;
  color: var(--md-sys-color-on-surface-variant);
}
.ge-deny-user {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: var(--ss-radius-pill);
  background: var(--md-sys-color-surface-container);
  border: 1px solid var(--ss-line);
  align-self: center;
}
.ge-deny-avatar {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  object-fit: cover;
  background: var(--md-sys-color-primary);
  color: var(--md-sys-color-on-primary);
  font-size: 11px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}
.ge-deny-uname {
  font-size: 13px;
  font-weight: 500;
}
.ge-deny-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.ge-deny-plat {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 13px;
  border-radius: var(--ss-radius-lg);
  border: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface-container-lowest);
  color: inherit;
  text-decoration: none;
  transition: background-color 0.16s ease, border-color 0.16s ease;
}
.ge-deny-plat:hover {
  background: var(--md-sys-color-surface-container);
  border-color: var(--ss-line-strong);
}
.ge-deny-plat-ico {
  width: 36px;
  height: 36px;
  border-radius: var(--ss-radius-md);
  border: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface);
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
  color: var(--md-sys-color-on-surface-variant);
}
.ge-deny-plat-go {
  font-size: 17px;
  color: var(--md-sys-color-on-surface-faint);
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

<script setup>
import { computed } from 'vue'

const props = defineProps({
  tone: { type: String, default: 'default' }, // 'default' | 'alert' | 'info'
  kicker: { type: String, default: '' },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  actionLabel: { type: String, default: '' },
  actionTone: { type: String, default: '' }, // 'primary' | 'danger' | 'outlined'
  icon: { type: String, default: '' },
  thumbnail: { type: String, default: '' },
  thumbnailAlt: { type: String, default: '' },
  alertBadge: { type: Boolean, default: false },
  role: { type: String, default: 'status' },
})

const emit = defineEmits(['action'])

const btnClass = computed(() => {
  const t = props.actionTone || (props.tone === 'alert' ? 'danger' : 'primary')
  if (t === 'danger') return 'm3-btn danger-filled'
  if (t === 'outlined') return 'm3-btn outlined'
  return 'm3-btn filled'
})
</script>

<template>
  <section class="ge-pc" :class="`is-${tone}`" :role="role || undefined">
    <div v-if="$slots.leading || thumbnail || icon" class="ge-pc-lead">
      <slot name="leading">
        <div v-if="thumbnail" class="ge-pc-thumb">
          <img :src="thumbnail" :alt="thumbnailAlt || title" />
          <span v-if="alertBadge" class="ge-pc-badge" aria-hidden="true">!</span>
        </div>
        <span v-else-if="icon" class="ge-pc-ico" aria-hidden="true">
          <span class="ms">{{ icon }}</span>
        </span>
      </slot>
    </div>

    <div class="ge-pc-body">
      <span v-if="kicker" class="ge-pc-kicker">{{ kicker }}</span>
      <h2 class="ge-pc-title">{{ title }}</h2>
      <p v-if="description" class="ge-pc-desc">{{ description }}</p>
      <slot name="meta" />
    </div>

    <div v-if="$slots.action || actionLabel" class="ge-pc-act">
      <slot name="action">
        <button type="button" :class="btnClass" @click="emit('action')">
          {{ actionLabel }}
        </button>
      </slot>
    </div>
  </section>
</template>

<style scoped>
.ge-pc {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  border-radius: 12px;
  border: 1px solid var(--ge-next-edge, var(--ss-line-strong));
  background: var(--ge-next-bg, var(--md-sys-color-surface-container-low));
  min-width: 0;
}
.ge-pc:not(:has(.ge-pc-lead)) {
  grid-template-columns: minmax(0, 1fr) auto;
}
.ge-pc.is-alert {
  border-color: var(--ge-alert-edge, var(--md-sys-color-error));
  border-left: 4px solid var(--md-sys-color-error);
  background: var(--ge-alert-bg, var(--md-sys-color-error-soft));
}
.ge-pc.is-info {
  border-color: var(--ge-info-edge, var(--ss-line-strong));
  background: var(--ge-info-surface, var(--md-sys-color-surface-container-low));
}
.ge-pc-lead {
  display: flex;
  align-items: center;
  justify-content: center;
}
.ge-pc-ico {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  border: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface);
  color: var(--md-sys-color-on-surface);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}
.ge-pc.is-alert .ge-pc-ico {
  border-color: var(--ge-alert-edge, var(--md-sys-color-error));
  color: var(--md-sys-color-error);
}
.ge-pc.is-info .ge-pc-ico {
  border-color: var(--ge-info-edge, var(--ss-line-strong));
  color: var(--ge-info-ink, var(--md-sys-color-on-surface));
}
.ge-pc-thumb {
  position: relative;
  width: 72px;
  height: 46px;
  border-radius: 8px;
  border: 1px solid var(--ss-line);
  background: var(--md-sys-color-surface);
  flex: none;
}
.ge-pc-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 7px;
  display: block;
}
.ge-pc-badge {
  position: absolute;
  top: -6px;
  right: -6px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--md-sys-color-error);
  color: var(--ge-on-alert, #ffffff);
  font-size: 11px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 0 2px var(--ge-alert-bg, var(--md-sys-color-surface));
}
.ge-pc-body {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.ge-pc-kicker {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--md-sys-color-on-surface-variant);
}
.ge-pc.is-alert .ge-pc-kicker {
  color: var(--md-sys-color-error);
}
.ge-pc.is-info .ge-pc-kicker {
  color: var(--ge-info-ink, var(--md-sys-color-on-surface-variant));
}
.ge-pc-title {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.35;
  color: var(--md-sys-color-on-surface);
  overflow-wrap: anywhere;
}
.ge-pc-desc {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.5;
  color: var(--md-sys-color-on-surface-variant);
  overflow-wrap: anywhere;
}
.ge-pc-act {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
}
.ge-pc-act .m3-btn {
  border-radius: 10px;
  font-weight: 600;
}
@media (max-width: 680px) {
  .ge-pc {
    grid-template-columns: minmax(0, 1fr);
    padding: 15px 16px;
    gap: 12px;
  }
  .ge-pc-lead {
    display: none;
  }
  .ge-pc-act {
    width: 100%;
  }
  .ge-pc-act .m3-btn {
    width: 100%;
  }
}
</style>

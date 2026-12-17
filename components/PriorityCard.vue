<script setup>
import { computed } from 'vue'

const props = defineProps({
  tone: { type: String, default: 'neutral' }, // 'neutral' | 'info' | 'error'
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
  const t = props.actionTone || (props.tone === 'error' ? 'danger' : 'primary')
  if (t === 'danger') return 'ge-btn danger-filled'
  if (t === 'outlined') return 'ge-btn outlined'
  return 'ge-btn filled'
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
  border-radius: var(--ge-radius-lg);
  border: 1px solid var(--ge-next-edge);
  background: var(--ge-next-bg);
  min-width: 0;
}
.ge-pc:not(:has(.ge-pc-lead)) {
  grid-template-columns: minmax(0, 1fr) auto;
}
.ge-pc.is-error {
  border-color: var(--ge-alert-edge);
  border-left: 4px solid var(--ge-error);
  background: var(--ge-alert-bg);
}
.ge-pc.is-info {
  border-color: var(--ge-info-edge);
  background: var(--ge-info-surface);
}
.ge-pc-lead {
  display: flex;
  align-items: center;
  justify-content: center;
}
.ge-pc-ico {
  width: 44px;
  height: 44px;
  border-radius: var(--ge-radius-md);
  border: 1px solid var(--ge-border);
  background: var(--ge-bg);
  color: var(--ge-fg);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}
.ge-pc.is-error .ge-pc-ico {
  border-color: var(--ge-alert-edge);
  color: var(--ge-error);
}
.ge-pc.is-info .ge-pc-ico {
  border-color: var(--ge-info-edge);
  color: var(--ge-info-ink);
}
.ge-pc-thumb {
  position: relative;
  width: 72px;
  height: 46px;
  border-radius: 8px;
  border: 1px solid var(--ge-border);
  background: var(--ge-bg);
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
  background: var(--ge-error);
  color: var(--ge-on-alert);
  font-size: 11px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 0 2px var(--ge-alert-bg);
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
  color: var(--ge-fg-muted);
}
.ge-pc.is-error .ge-pc-kicker {
  color: var(--ge-error);
}
.ge-pc.is-info .ge-pc-kicker {
  color: var(--ge-info-ink);
}
.ge-pc-title {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.35;
  color: var(--ge-fg);
  overflow-wrap: anywhere;
}
.ge-pc-desc {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.5;
  color: var(--ge-fg-muted);
  overflow-wrap: anywhere;
}
.ge-pc-act {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
}
.ge-pc-act .ge-btn {
  border-radius: var(--ge-radius-md);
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
  .ge-pc-act .ge-btn {
    width: 100%;
  }
}
</style>

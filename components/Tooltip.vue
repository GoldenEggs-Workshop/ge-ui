<script setup>
import { computed, nextTick, onBeforeUnmount, ref, useId, useSlots, watch } from 'vue'
import {
  closeTopLayer,
  computePopoverStyle,
  openTopLayer,
  resolvePortalTarget,
} from '../utils/floatingPopover.js'

const props = defineProps({
  content: { type: String, default: '' },
  placement: { type: String, default: 'top' }, // 'top' | 'bottom' | 'left' | 'right'
  delay: { type: Number, default: 180 },
  disabled: { type: Boolean, default: false },
})

const slots = useSlots()
const tooltipId = `ge-tt-${useId()}`

const triggerRef = ref(null)
const panelRef = ref(null)
const visible = ref(false)
const portalTarget = ref('body')
const panelStyle = ref({})

let openTimer = null

const hasContent = computed(() => Boolean(props.content || slots.content))

function clearTimer() {
  if (openTimer !== null) {
    clearTimeout(openTimer)
    openTimer = null
  }
}

function updatePosition() {
  if (!visible.value || !triggerRef.value || !panelRef.value) return
  panelStyle.value = computePopoverStyle(triggerRef.value, panelRef.value, {
    matchTriggerWidth: false,
    minWidth: 0,
    gap: 8,
    placement: props.placement,
    align: 'center',
  })
}

function onKeyDown(e) {
  if (e.key === 'Escape' && visible.value) {
    hide()
  }
}

function onScrollOrResize() {
  if (!visible.value) return
  updatePosition()
}

function attachListeners() {
  if (typeof window === 'undefined') return
  window.addEventListener('keydown', onKeyDown, true)
  window.addEventListener('resize', onScrollOrResize)
  window.addEventListener('scroll', onScrollOrResize, true)
}

function detachListeners() {
  if (typeof window === 'undefined') return
  window.removeEventListener('keydown', onKeyDown, true)
  window.removeEventListener('resize', onScrollOrResize)
  window.removeEventListener('scroll', onScrollOrResize, true)
}

function showNow() {
  clearTimer()
  if (props.disabled || !hasContent.value || visible.value) return
  portalTarget.value = resolvePortalTarget(triggerRef.value)
  visible.value = true
  attachListeners()
  nextTick(() => {
    openTopLayer(panelRef.value)
    updatePosition()
  })
}

function scheduleOpen() {
  clearTimer()
  if (props.disabled || !hasContent.value || visible.value) return
  const wait = Math.max(0, Number(props.delay) || 0)
  if (wait === 0) {
    showNow()
    return
  }
  openTimer = setTimeout(() => {
    openTimer = null
    showNow()
  }, wait)
}

function hide() {
  clearTimer()
  if (!visible.value) return
  closeTopLayer(panelRef.value)
  visible.value = false
  detachListeners()
}

function onFocusOut(e) {
  if (e.relatedTarget && triggerRef.value?.contains(e.relatedTarget)) return
  hide()
}

watch(
  () => [props.disabled, hasContent.value],
  ([disabled, ok]) => {
    if (disabled || !ok) hide()
  },
)

watch(
  () => [props.content, props.placement],
  () => {
    if (visible.value) nextTick(updatePosition)
  },
)

onBeforeUnmount(() => {
  clearTimer()
  closeTopLayer(panelRef.value)
  detachListeners()
})
</script>

<template>
  <span
    ref="triggerRef"
    class="ge-tt-trigger"
    :aria-describedby="visible ? tooltipId : undefined"
    @mouseenter="scheduleOpen"
    @mouseleave="hide"
    @focusin="showNow"
    @focusout="onFocusOut"
  >
    <slot />
  </span>

  <Teleport v-if="visible" :to="portalTarget">
    <div
      :id="tooltipId"
      ref="panelRef"
      popover="manual"
      role="tooltip"
      class="ge-popover ge-tt-panel"
      :style="panelStyle"
    >
      <slot name="content">{{ content }}</slot>
    </div>
  </Teleport>
</template>

<style scoped>
.ge-tt-trigger {
  display: inline-flex;
  align-items: center;
  max-width: 100%;
}

.ge-tt-panel {
  padding: 5px 9px;
  border-radius: var(--ge-radius-sm);
  border-color: transparent;
  background: var(--ge-primary);
  color: var(--ge-on-primary);
  box-shadow: var(--ge-shadow-lift);
  font-size: 12px;
  font-weight: 500;
  line-height: 1.4;
  max-width: 260px;
  word-break: break-word;
  pointer-events: none;
}
</style>

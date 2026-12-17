<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  closeTopLayer,
  computePopoverStyle,
  openTopLayer,
  registerActivePopover,
  resolvePortalTarget,
  unregisterActivePopover,
} from '../utils/floatingPopover.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  placement: { type: String, default: 'bottom' }, // 'bottom' | 'top' | 'left' | 'right'
  align: { type: String, default: 'start' }, // 'start' | 'center' | 'end'
  matchTriggerWidth: { type: Boolean, default: false },
  minWidth: { type: Number, default: 180 },
  gap: { type: Number, default: 6 },
  trigger: { type: String, default: 'click' }, // 'click' | 'manual'
  disabled: { type: Boolean, default: false },
})

const emit = defineEmits(['update:open', 'open', 'close'])

const triggerRef = ref(null)
const panelRef = ref(null)
const isOpen = ref(false)
const portalTarget = ref('body')
const panelStyle = ref({})

let handledBySlot = false

function updatePosition() {
  if (!isOpen.value || !triggerRef.value || !panelRef.value) return
  panelStyle.value = computePopoverStyle(triggerRef.value, panelRef.value, {
    matchTriggerWidth: props.matchTriggerWidth,
    minWidth: props.minWidth,
    gap: props.gap,
    placement: props.placement,
    align: props.align,
  })
}

function focusTrigger() {
  const focusable = triggerRef.value?.querySelector?.(
    'button:not(:disabled), a[href], input:not(:disabled), [tabindex]:not([tabindex="-1"])',
  )
  ;(focusable || triggerRef.value)?.focus?.()
}

function onDocPointerDown(e) {
  if (triggerRef.value?.contains(e.target) || panelRef.value?.contains(e.target)) return
  close()
}

function onKeyDown(e) {
  if (!isOpen.value) return
  if (e.key === 'Escape') {
    e.preventDefault()
    e.stopPropagation()
    const focusInside = Boolean(
      typeof document !== 'undefined' && panelRef.value?.contains(document.activeElement),
    )
    close()
    if (focusInside) focusTrigger()
  }
}

function onScrollOrResize(e) {
  if (!isOpen.value) return
  if (e?.type === 'scroll' && panelRef.value?.contains(e.target)) return
  updatePosition()
}

function attachListeners() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return
  document.addEventListener('pointerdown', onDocPointerDown, true)
  window.addEventListener('keydown', onKeyDown, true)
  window.addEventListener('resize', onScrollOrResize)
  window.addEventListener('scroll', onScrollOrResize, true)
}

function detachListeners() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return
  document.removeEventListener('pointerdown', onDocPointerDown, true)
  window.removeEventListener('keydown', onKeyDown, true)
  window.removeEventListener('resize', onScrollOrResize)
  window.removeEventListener('scroll', onScrollOrResize, true)
}

function openPanel(emitChange = true) {
  if (props.disabled || isOpen.value) return
  portalTarget.value = resolvePortalTarget(triggerRef.value)
  registerActivePopover(close, () => panelRef.value)
  isOpen.value = true
  attachListeners()
  if (emitChange) {
    emit('update:open', true)
    emit('open')
  }
  nextTick(() => {
    openTopLayer(panelRef.value)
    updatePosition()
  })
}

function close(emitChange = true) {
  if (!isOpen.value) return
  closeTopLayer(panelRef.value)
  isOpen.value = false
  detachListeners()
  unregisterActivePopover(close)
  if (emitChange) {
    emit('update:open', false)
    emit('close')
  }
}

function toggle() {
  if (props.disabled) return
  handledBySlot = true
  Promise.resolve().then(() => {
    handledBySlot = false
  })
  if (isOpen.value) close()
  else openPanel()
}

function onTriggerWrapClick() {
  if (props.trigger !== 'click' || props.disabled) return
  if (handledBySlot) {
    handledBySlot = false
    return
  }
  if (isOpen.value) close()
  else openPanel()
}

onMounted(() => {
  if (props.open && !props.disabled) {
    openPanel(false)
  }
})

watch(
  () => props.open,
  (val) => {
    if (val && !isOpen.value && !props.disabled) openPanel(false)
    else if (!val && isOpen.value) close(false)
  },
)

watch(
  () => props.disabled,
  (d) => {
    if (d && isOpen.value) close()
  },
)

watch(
  () => [props.placement, props.align, props.matchTriggerWidth, props.minWidth, props.gap],
  () => {
    if (isOpen.value) nextTick(updatePosition)
  },
)

onBeforeUnmount(() => {
  closeTopLayer(panelRef.value)
  detachListeners()
  unregisterActivePopover(close)
})

defineExpose({ open: openPanel, close, toggle, updatePosition })
</script>

<template>
  <span ref="triggerRef" class="ge-pop-trigger" @click="onTriggerWrapClick">
    <slot name="trigger" :open="isOpen" :toggle="toggle" />
  </span>

  <Teleport v-if="isOpen" :to="portalTarget">
    <div
      ref="panelRef"
      popover="manual"
      class="ge-popover ge-pop-panel"
      :style="panelStyle"
    >
      <slot :open="isOpen" :close="close" />
    </div>
  </Teleport>
</template>

<style scoped>
.ge-pop-trigger {
  display: inline-flex;
  align-items: center;
  max-width: 100%;
}

.ge-pop-panel {
  padding: 12px;
}
</style>

<script setup>
import { computed, onBeforeUnmount, ref, useId, watch } from 'vue'

const props = defineProps({
  size: { type: [Number, String], default: 28 },
  variant: { type: String, default: 'grid' }, // 'grid' | 'pass' | 'flask' | 'egg' ('pad' alias -> 'flask')
  animated: { type: Boolean, default: false },
  playOnHover: { type: Boolean, default: false },
  playTrigger: { type: Number, default: 0 },
  cutout: { type: String, default: '' },
  label: { type: String, default: '' },
})

const uid = useId()
const passLeftMaskId = `ge-logo-pass-l-${uid}`
const passRightMaskId = `ge-logo-pass-r-${uid}`
const flaskMaskId = `ge-logo-flask-m-${uid}`
const flaskClipId = `ge-logo-flask-c-${uid}`
const eggMaskId = `ge-logo-egg-m-${uid}`

const ONCE_DURATION_MS = {
  grid: 3260,
  pass: 3140,
  flask: 3260,
  egg: 2560,
}

const kind = computed(() => {
  if (props.variant === 'pass') return 'pass'
  if (props.variant === 'flask' || props.variant === 'pad') return 'flask'
  if (props.variant === 'egg') return 'egg'
  return 'grid'
})

const playingOnce = ref(false)
let onceTimer = null

function prefersReducedMotion() {
  return typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
}

function play() {
  if (props.animated || playingOnce.value || prefersReducedMotion()) return
  playingOnce.value = true
  clearTimeout(onceTimer)
  onceTimer = setTimeout(() => {
    playingOnce.value = false
    onceTimer = null
  }, ONCE_DURATION_MS[kind.value] || 1800)
}

watch(
  () => props.playTrigger,
  (val, prev) => {
    if (val > 0 && val !== prev) play()
  },
)

watch(
  () => props.animated,
  (val) => {
    if (val && playingOnce.value) {
      clearTimeout(onceTimer)
      onceTimer = null
      playingOnce.value = false
    }
  },
)

onBeforeUnmount(() => {
  clearTimeout(onceTimer)
  onceTimer = null
})

defineExpose({ play })

const isMotion = computed(() => props.animated || playingOnce.value)
const isOnce = computed(() => !props.animated && playingOnce.value)
const svgStyle = computed(() => (props.cutout ? { '--ge-logo-cutout': props.cutout } : undefined))

function onMouseEnter() {
  if (props.playOnHover) play()
}
</script>

<template>
  <slot :size="size" :variant="kind" :animated="animated" :playing="isMotion">
    <!-- 1. PASS: 16px vertical split pass card (static mask / ID-B1 loop or one-shot) -->
    <svg
      v-if="kind === 'pass'"
      class="ge-brand-mark"
      :class="{
        'ge-brand-mark--animated': isMotion,
        'ge-logo-anim-pass': animated,
        'ge-logo-once-pass': isOnce,
      }"
      :style="svgStyle"
      :width="size"
      :height="size"
      viewBox="0 0 256 256"
      fill="none"
      :role="label ? 'img' : undefined"
      :aria-label="label || undefined"
      :aria-hidden="label ? undefined : 'true'"
      @mouseenter="onMouseEnter"
    >
      <template v-if="isMotion">
        <g class="id-half-l">
          <path d="M56 50 L120 50 L120 206 L56 206 C38 206 24 192 24 174 L24 82 C24 64 38 50 56 50 Z" class="bl-main" />
          <circle cx="74" cy="108" r="20" class="bl-cutout" />
          <path d="M46 168 C46 148 58 138 74 138 C90 138 102 148 102 168 Z" class="bl-cutout" />
        </g>
        <g class="id-half-r">
          <path d="M136 50 L200 50 C218 50 232 64 232 82 L232 174 C232 192 218 206 200 206 L136 206 Z" class="bl-accent" />
          <rect class="id-bar-1 id-bar-anim bl-cutout" x="156" y="96" width="54" height="18" rx="9" />
          <rect class="id-bar-2 id-bar-anim bl-cutout" x="156" y="132" width="38" height="18" rx="9" />
        </g>
      </template>
      <template v-else>
        <defs>
          <mask :id="passLeftMaskId">
            <rect width="256" height="256" fill="#ffffff" />
            <circle cx="74" cy="108" r="20" fill="#000000" />
            <path d="M46 168 C46 148 58 138 74 138 C90 138 102 148 102 168 Z" fill="#000000" />
          </mask>
          <mask :id="passRightMaskId">
            <rect width="256" height="256" fill="#ffffff" />
            <rect x="156" y="96" width="54" height="18" rx="9" fill="#000000" />
            <rect x="156" y="132" width="38" height="18" rx="9" fill="#000000" />
          </mask>
        </defs>
        <path
          d="M56 50 L120 50 L120 206 L56 206 C38 206 24 192 24 174 L24 82 C24 64 38 50 56 50 Z"
          class="bl-main"
          :mask="`url(#${passLeftMaskId})`"
        />
        <path
          d="M136 50 L200 50 C218 50 232 64 232 82 L232 174 C232 192 218 206 200 206 L136 206 Z"
          class="bl-accent"
          :mask="`url(#${passRightMaskId})`"
        />
      </template>
    </svg>

    <!-- 2. FLASK: 16px horizontal split graduated lab flask (static mask / RD-3B loop or one-shot) -->
    <svg
      v-else-if="kind === 'flask'"
      class="ge-brand-mark"
      :class="{
        'ge-brand-mark--animated': isMotion,
        'ge-logo-anim-flask': animated,
        'ge-logo-once-flask': isOnce,
      }"
      :style="svgStyle"
      :width="size"
      :height="size"
      viewBox="0 0 256 256"
      fill="none"
      :role="label ? 'img' : undefined"
      :aria-label="label || undefined"
      :aria-hidden="label ? undefined : 'true'"
      @mouseenter="onMouseEnter"
    >
      <template v-if="isMotion">
        <defs>
          <clipPath :id="flaskClipId">
            <rect x="-44" y="-116" width="88" height="26" rx="13" />
            <path d="M -28 -90 L 28 -90 L 28 -42 L 83 53 C 91 68 80 88 62 88 L -62 88 C -80 88 -91 68 -83 53 L -28 -42 Z" />
          </clipPath>
        </defs>
        <g transform="translate(128 140)">
          <g class="rd-glass-tilt ge-logo-piv">
            <rect x="-128" y="-128" width="256" height="256" fill="transparent" />
            <g :clip-path="`url(#${flaskClipId})`">
              <g class="rd-grav-plane ge-logo-piv">
                <rect x="-140" y="-140" width="280" height="280" fill="transparent" />
                <rect x="-150" y="-150" width="300" height="142" class="bl-main" />
                <rect x="-150" y="8" width="300" height="142" class="bl-indigo" />
              </g>
              <rect x="16" y="26" width="30" height="12" rx="6" class="bl-cutout" />
              <rect x="16" y="51" width="42" height="12" rx="6" class="bl-cutout" />
            </g>
          </g>
        </g>
      </template>
      <template v-else>
        <defs>
          <mask :id="flaskMaskId">
            <rect width="256" height="256" fill="#ffffff" />
            <rect x="144" y="166" width="30" height="12" rx="6" fill="#000000" />
            <rect x="144" y="191" width="42" height="12" rx="6" fill="#000000" />
          </mask>
        </defs>
        <rect x="84" y="24" width="88" height="26" rx="13" class="bl-main" />
        <path d="M100 50 L156 50 L156 98 L176 132 L80 132 L100 98 Z" class="bl-main" />
        <path
          d="M71 148 L185 148 L211 193 C219 208 208 228 190 228 L66 228 C48 228 37 208 45 193 Z"
          class="bl-indigo"
          :mask="`url(#${flaskMaskId})`"
        />
      </template>
    </svg>

    <!-- 3. EGG: arcade chomper + golden egg (static mask / MINI-R2 loop or one-shot chomp & respawn) -->
    <svg
      v-else-if="kind === 'egg'"
      class="ge-brand-mark"
      :class="{
        'ge-brand-mark--animated': isMotion,
        'ge-logo-anim-egg': animated,
        'ge-logo-once-egg': isOnce,
      }"
      :style="svgStyle"
      :width="size"
      :height="size"
      viewBox="0 0 256 256"
      fill="none"
      :role="label ? 'img' : undefined"
      :aria-label="label || undefined"
      :aria-hidden="label ? undefined : 'true'"
      @mouseenter="onMouseEnter"
    >
      <template v-if="isMotion">
        <g transform="translate(193 128)">
          <g class="egg-track-1">
            <g class="egg-appear-1 ge-logo-piv">
              <rect x="-36" y="-36" width="72" height="72" fill="transparent" />
              <path
                d="M 0 -33 C -16 -33 -27 -7 -27 10 C -27 25 -15 33 0 33 C 15 33 27 25 27 10 C 27 -7 16 -33 0 -33 Z"
                class="bl-gold"
              />
            </g>
          </g>
          <g class="egg-track-2">
            <g class="egg-appear-2 ge-logo-piv">
              <rect x="-36" y="-36" width="72" height="72" fill="transparent" />
              <path
                d="M 0 -33 C -16 -33 -27 -7 -27 10 C -27 25 -15 33 0 33 C 15 33 27 25 27 10 C 27 -7 16 -33 0 -33 Z"
                class="bl-gold"
              />
            </g>
          </g>
        </g>
        <g transform="translate(116 128)">
          <g class="pac-wrap ge-logo-piv">
            <rect x="-94" y="-94" width="188" height="188" fill="transparent" />
            <g class="pac-top ge-logo-piv">
              <rect x="-92" y="-92" width="184" height="184" fill="transparent" />
              <path d="M 0 0 L -86.93 23.29 A 90 90 0 1 1 90 0 Z" class="bl-main" />
            </g>
            <g class="pac-bot ge-logo-piv">
              <rect x="-92" y="-92" width="184" height="184" fill="transparent" />
              <path d="M 0 0 L 90 0 A 90 90 0 1 1 -86.93 -23.29 Z" class="bl-main" />
            </g>
            <circle class="pac-seal bl-main" cx="0" cy="0" r="90" />
            <g class="pac-eye-orbit ge-logo-piv">
              <rect x="-92" y="-92" width="184" height="184" fill="transparent" />
              <g transform="translate(4 -52)">
                <g class="pac-eye ge-logo-piv">
                  <rect x="-14" y="-14" width="28" height="28" fill="transparent" />
                  <circle cx="0" cy="0" r="12" class="bl-cutout" />
                </g>
              </g>
            </g>
          </g>
        </g>
      </template>
      <template v-else>
        <defs>
          <mask :id="eggMaskId">
            <rect width="256" height="256" fill="#ffffff" />
            <circle cx="120" cy="76" r="12" fill="#000000" />
          </mask>
        </defs>
        <path
          d="M116.0 128.0 L181.82 66.62 A90 90 0 1 0 181.82 189.38 Z"
          class="bl-main"
          :mask="`url(#${eggMaskId})`"
        />
        <path
          d="M193 95 C177 95 166 121 166 138 C166 153 178 161 193 161 C208 161 220 153 220 138 C220 121 209 95 193 95 Z"
          class="bl-gold"
        />
      </template>
    </svg>

    <!-- 4. GRID: 16px compact 4-tile geometric grid (outer R26 / inner r6; OA-1 loop or one-shot) -->
    <svg
      v-else
      class="ge-brand-mark"
      :class="{
        'ge-brand-mark--animated': isMotion,
        'ge-logo-anim-grid': animated,
        'ge-logo-once-grid': isOnce,
      }"
      :style="svgStyle"
      :width="size"
      :height="size"
      viewBox="0 0 256 256"
      fill="none"
      :role="label ? 'img' : undefined"
      :aria-label="label || undefined"
      :aria-hidden="label ? undefined : 'true'"
      @mouseenter="onMouseEnter"
    >
      <g transform="translate(128 128)">
        <g :class="isMotion ? 'oa-rotor ge-logo-piv' : undefined">
          <rect v-if="isMotion" x="-108" y="-108" width="216" height="216" fill="transparent" />
          <path
            :class="isMotion ? 'q-tl bl-main' : 'bl-main'"
            d="M-82 -108 L-14 -108 A6 6 0 0 1 -8 -102 L-8 -14 A6 6 0 0 1 -14 -8 L-102 -8 A6 6 0 0 1 -108 -14 L-108 -82 A26 26 0 0 1 -82 -108 Z"
          />
          <path
            :class="isMotion ? 'q-tr bl-accent' : 'bl-accent'"
            d="M14 -108 L82 -108 A26 26 0 0 1 108 -82 L108 -14 A6 6 0 0 1 102 -8 L14 -8 A6 6 0 0 1 8 -14 L8 -102 A6 6 0 0 1 14 -108 Z"
          />
          <path
            :class="isMotion ? 'q-bl bl-indigo' : 'bl-indigo'"
            d="M-102 8 L-14 8 A6 6 0 0 1 -8 14 L-8 102 A6 6 0 0 1 -14 108 L-82 108 A26 26 0 0 1 -108 82 L-108 14 A6 6 0 0 1 -102 8 Z"
          />
          <path
            :class="isMotion ? 'q-br bl-gold' : 'bl-gold'"
            d="M14 8 L102 8 A6 6 0 0 1 108 14 L108 82 A26 26 0 0 1 82 108 L14 108 A6 6 0 0 1 8 102 L8 14 A6 6 0 0 1 14 8 Z"
          />
        </g>
      </g>
    </svg>
  </slot>
</template>

<style scoped>
.ge-brand-mark {
  display: block;
  flex-shrink: 0;
}
.ge-brand-mark--animated {
  overflow: visible;
}
.ge-logo-piv {
  transform-box: fill-box;
  transform-origin: 50% 50%;
}

/* Theme palette */
.bl-main {
  fill: var(--ge-fg);
}
.bl-accent {
  fill: var(--ge-accent);
}
.bl-indigo {
  fill: var(--ge-logo-indigo, #4f46e5);
}
.bl-gold {
  fill: var(--ge-logo-gold, #e3ac52);
}
.bl-cutout {
  fill: var(--ge-logo-cutout, var(--ge-bg));
}

/* ================= 1. GRID (OA-1 loop & one-shot) ================= */
.ge-logo-anim-grid .oa-rotor { animation: geLogoGridRotor 3.2s linear infinite; }
.ge-logo-anim-grid .q-tl { animation: geLogoGridTL 0.8s cubic-bezier(0.4, 0, 0.2, 1) infinite; }
.ge-logo-anim-grid .q-tr { animation: geLogoGridTR 0.8s cubic-bezier(0.4, 0, 0.2, 1) infinite; }
.ge-logo-anim-grid .q-bl { animation: geLogoGridBL 0.8s cubic-bezier(0.4, 0, 0.2, 1) infinite; }
.ge-logo-anim-grid .q-br { animation: geLogoGridBR 0.8s cubic-bezier(0.4, 0, 0.2, 1) infinite; }

.ge-logo-once-grid .oa-rotor { animation: geLogoGridRotor 3.2s linear 1 forwards; }
.ge-logo-once-grid .q-tl { animation: geLogoGridTL 0.8s cubic-bezier(0.4, 0, 0.2, 1) 4 forwards; }
.ge-logo-once-grid .q-tr { animation: geLogoGridTR 0.8s cubic-bezier(0.4, 0, 0.2, 1) 4 forwards; }
.ge-logo-once-grid .q-bl { animation: geLogoGridBL 0.8s cubic-bezier(0.4, 0, 0.2, 1) 4 forwards; }
.ge-logo-once-grid .q-br { animation: geLogoGridBR 0.8s cubic-bezier(0.4, 0, 0.2, 1) 4 forwards; }

@keyframes geLogoGridRotor {
  0%, 4% { transform: rotate(0deg); animation-timing-function: cubic-bezier(0.55, 0.02, 0.2, 1); }
  19% { transform: rotate(93deg); animation-timing-function: ease-out; }
  23%, 29% { transform: rotate(90deg); animation-timing-function: cubic-bezier(0.55, 0.02, 0.2, 1); }
  44% { transform: rotate(183deg); animation-timing-function: ease-out; }
  48%, 54% { transform: rotate(180deg); animation-timing-function: cubic-bezier(0.55, 0.02, 0.2, 1); }
  69% { transform: rotate(273deg); animation-timing-function: ease-out; }
  73%, 79% { transform: rotate(270deg); animation-timing-function: cubic-bezier(0.55, 0.02, 0.2, 1); }
  94% { transform: rotate(363deg); animation-timing-function: ease-out; }
  98%, 100% { transform: rotate(360deg); }
}
@keyframes geLogoGridTL {
  0%, 100% { transform: translate(0, 0); }
  38% { transform: translate(5px, 5px); }
  76% { transform: translate(-1.5px, -1.5px); }
}
@keyframes geLogoGridTR {
  0%, 100% { transform: translate(0, 0); }
  38% { transform: translate(-5px, 5px); }
  76% { transform: translate(1.5px, -1.5px); }
}
@keyframes geLogoGridBL {
  0%, 100% { transform: translate(0, 0); }
  38% { transform: translate(5px, -5px); }
  76% { transform: translate(-1.5px, 1.5px); }
}
@keyframes geLogoGridBR {
  0%, 100% { transform: translate(0, 0); }
  38% { transform: translate(-5px, -5px); }
  76% { transform: translate(1.5px, 1.5px); }
}

/* ================= 2. PASS (ID-B1 loop & one-shot) ================= */
.ge-logo-anim-pass .id-bar-anim,
.ge-logo-once-pass .id-bar-anim {
  transform-box: fill-box;
  transform-origin: 0% 50%;
}
.ge-logo-anim-pass .id-half-l { animation: geLogoPassL 1.8s cubic-bezier(0.45, 0, 0.2, 1) infinite; }
.ge-logo-anim-pass .id-half-r { animation: geLogoPassR 1.8s cubic-bezier(0.45, 0, 0.2, 1) infinite; }
.ge-logo-anim-pass .id-bar-1 { animation: geLogoPassBar 1.8s ease-out infinite; }
.ge-logo-anim-pass .id-bar-2 { animation: geLogoPassBar 1.8s ease-out infinite 0.08s; }

.ge-logo-once-pass .id-half-l { animation: geLogoPassOnceL 1.5s cubic-bezier(0.45, 0, 0.2, 1) 2 forwards; }
.ge-logo-once-pass .id-half-r { animation: geLogoPassOnceR 1.5s cubic-bezier(0.45, 0, 0.2, 1) 2 forwards; }
.ge-logo-once-pass .id-bar-1 { animation: geLogoPassOnceBar 1.5s ease-out 2 forwards; }
.ge-logo-once-pass .id-bar-2 { animation: geLogoPassOnceBar 1.5s ease-out 0.08s 2 forwards; }

@keyframes geLogoPassL {
  0%, 10% { transform: translate(0px, 0px); }
  32% { transform: translate(-12px, -22px); }
  52% { transform: translate(2.5px, 4px); }
  62%, 100% { transform: translate(0px, 0px); }
}
@keyframes geLogoPassR {
  0%, 10% { transform: translate(0px, 0px); }
  32% { transform: translate(12px, 22px); }
  52% { transform: translate(-2.5px, -4px); }
  62%, 100% { transform: translate(0px, 0px); }
}
@keyframes geLogoPassBar {
  0%, 46% { transform: scaleX(0.42); opacity: 0.65; }
  62%, 88% { transform: scaleX(1); opacity: 1; }
  100% { transform: scaleX(0.42); opacity: 0.65; }
}
@keyframes geLogoPassOnceL {
  0% { transform: translate(0px, 0px); }
  30% { transform: translate(-12px, -22px); }
  56% { transform: translate(2.5px, 4px); }
  72%, 100% { transform: translate(0px, 0px); }
}
@keyframes geLogoPassOnceR {
  0% { transform: translate(0px, 0px); }
  30% { transform: translate(12px, 22px); }
  56% { transform: translate(-2.5px, -4px); }
  72%, 100% { transform: translate(0px, 0px); }
}
@keyframes geLogoPassOnceBar {
  0% { transform: scaleX(1); opacity: 1; }
  22%, 44% { transform: scaleX(0.42); opacity: 0.65; }
  68%, 100% { transform: scaleX(1); opacity: 1; }
}

/* ================= 3. FLASK (RD-3B loop & one-shot) ================= */
.ge-logo-anim-flask .rd-glass-tilt { animation: geLogoFlaskGlass 2.4s cubic-bezier(0.37, 0, 0.63, 1) infinite; }
.ge-logo-anim-flask .rd-grav-plane {
  animation: geLogoFlaskGrav 2.4s cubic-bezier(0.37, 0, 0.63, 1) infinite;
  animation-delay: -2.22s;
}

.ge-logo-once-flask .rd-glass-tilt { animation: geLogoFlaskOnceGlass 3.2s linear 1 forwards; }
.ge-logo-once-flask .rd-grav-plane { animation: geLogoFlaskOnceGrav 3.2s linear 1 forwards; }

@keyframes geLogoFlaskGlass {
  0%, 100% { transform: rotate(-10deg); }
  50% { transform: rotate(10deg); }
}
@keyframes geLogoFlaskGrav {
  0%, 100% { transform: rotate(11.2deg); }
  50% { transform: rotate(-11.2deg); }
}
@keyframes geLogoFlaskOnceGlass {
  0% { transform: rotate(0deg); animation-timing-function: cubic-bezier(0.37, 0, 0.63, 1); }
  13% { transform: rotate(-10deg); animation-timing-function: cubic-bezier(0.37, 0, 0.63, 1); }
  38% { transform: rotate(10deg); animation-timing-function: cubic-bezier(0.37, 0, 0.63, 1); }
  63% { transform: rotate(-10deg); animation-timing-function: cubic-bezier(0.37, 0, 0.63, 1); }
  87% { transform: rotate(10deg); animation-timing-function: cubic-bezier(0.37, 0, 0.63, 1); }
  100% { transform: rotate(0deg); }
}
@keyframes geLogoFlaskOnceGrav {
  0% { transform: rotate(0deg); animation-timing-function: cubic-bezier(0.37, 0, 0.63, 1); }
  16.5% { transform: rotate(11.2deg); animation-timing-function: cubic-bezier(0.37, 0, 0.63, 1); }
  41.5% { transform: rotate(-11.2deg); animation-timing-function: cubic-bezier(0.37, 0, 0.63, 1); }
  66.5% { transform: rotate(11.2deg); animation-timing-function: cubic-bezier(0.37, 0, 0.63, 1); }
  90.5% { transform: rotate(-11.2deg); animation-timing-function: cubic-bezier(0.37, 0, 0.63, 1); }
  100% { transform: rotate(0deg); }
}

/* ================= 4. EGG (MINI-R2 loop & one-shot chomp/respawn) ================= */
.ge-logo-anim-egg .pac-top { animation: geLogoEggTop 1.25s linear infinite; }
.ge-logo-anim-egg .pac-bot { animation: geLogoEggBot 1.25s linear infinite; }
.ge-logo-anim-egg .pac-seal { animation: geLogoEggSeal 1.25s step-end infinite; }
.ge-logo-anim-egg .pac-eye-orbit { animation: geLogoEggEyeOrb 1.25s linear infinite; }
.ge-logo-anim-egg .pac-eye { animation: geLogoEggEyeSq 1.25s ease-in-out infinite; }
.ge-logo-anim-egg .pac-wrap { animation: geLogoEggGulp 1.25s ease-in-out infinite; }
.ge-logo-anim-egg .egg-track-1 { animation: geLogoEggTrack 2.5s linear infinite -0.7s; }
.ge-logo-anim-egg .egg-track-2 { animation: geLogoEggTrack 2.5s linear infinite -1.95s; }
.ge-logo-anim-egg .egg-appear-1 { animation: geLogoEggAppear 2.5s linear infinite -0.7s; }
.ge-logo-anim-egg .egg-appear-2 { animation: geLogoEggAppear 2.5s linear infinite -1.95s; }

.ge-logo-once-egg .pac-top { animation: geLogoEggOnceTop 1.25s linear 2 forwards; }
.ge-logo-once-egg .pac-bot { animation: geLogoEggOnceBot 1.25s linear 2 forwards; }
.ge-logo-once-egg .pac-seal { animation: geLogoEggOnceSeal 1.25s step-end 2 forwards; }
.ge-logo-once-egg .pac-eye-orbit { animation: geLogoEggOnceEyeOrb 1.25s linear 2 forwards; }
.ge-logo-once-egg .pac-eye { animation: geLogoEggOnceEyeSq 1.25s ease-in-out 2 forwards; }
.ge-logo-once-egg .pac-wrap { animation: geLogoEggOnceGulp 1.25s ease-in-out 2 forwards; }
.ge-logo-once-egg .egg-track-1 { animation: geLogoEggOnceEatTrack 1.25s linear 2 forwards; }
.ge-logo-once-egg .egg-appear-1 { animation: geLogoEggOnceEatAppear 1.25s linear 2 forwards; }
.ge-logo-once-egg .egg-track-2 { animation: geLogoEggOnceSpawnTrack 1.25s linear 2 forwards; }
.ge-logo-once-egg .egg-appear-2 { animation: geLogoEggOnceSpawnAppear 1.25s linear 2 forwards; }

@keyframes geLogoEggTop {
  0% { transform: rotate(-44deg); animation-timing-function: cubic-bezier(0.6, 0, 0.18, 1); }
  20%, 38% { transform: rotate(5deg); animation-timing-function: cubic-bezier(0.25, 0.85, 0.35, 1); }
  68%, 100% { transform: rotate(-44deg); }
}
@keyframes geLogoEggBot {
  0% { transform: rotate(44deg); animation-timing-function: cubic-bezier(0.6, 0, 0.18, 1); }
  20%, 38% { transform: rotate(-5deg); animation-timing-function: cubic-bezier(0.25, 0.85, 0.35, 1); }
  68%, 100% { transform: rotate(44deg); }
}
@keyframes geLogoEggSeal {
  0% { opacity: 0; }
  19% { opacity: 1; }
  39% { opacity: 0; }
  100% { opacity: 0; }
}
@keyframes geLogoEggEyeOrb {
  0% { transform: rotate(-9deg); animation-timing-function: cubic-bezier(0.6, 0, 0.18, 1); }
  20%, 38% { transform: rotate(4deg); animation-timing-function: cubic-bezier(0.25, 0.85, 0.35, 1); }
  68%, 100% { transform: rotate(-9deg); }
}
@keyframes geLogoEggEyeSq {
  0%, 16%, 40%, 100% { transform: scale(1, 1); }
  27% { transform: scale(1.14, 0.66); }
}
@keyframes geLogoEggGulp {
  0%, 18%, 40%, 100% { transform: scale(1, 1); }
  28% { transform: scale(1.05, 0.95); }
}
@keyframes geLogoEggTrack {
  0% { transform: translateX(51px); animation-timing-function: cubic-bezier(0.36, 0.08, 0.74, 0.56); }
  37% { transform: translateX(-71px); }
  37.01%, 100% { transform: translateX(51px); }
}
@keyframes geLogoEggAppear {
  0% { transform: scale(0.05); opacity: 0; animation-timing-function: cubic-bezier(0.26, 0.08, 0.26, 1); }
  25% { transform: scale(1); opacity: 1; animation-timing-function: linear; }
  29.5% { transform: scale(1); opacity: 1; animation-timing-function: cubic-bezier(0.45, 0, 0.85, 0.5); }
  37% { transform: scale(0.28); opacity: 0; }
  100% { transform: scale(0.05); opacity: 0; }
}

@keyframes geLogoEggOnceTop {
  0% { transform: rotate(-43deg); animation-timing-function: cubic-bezier(0.6, 0, 0.18, 1); }
  22%, 38% { transform: rotate(5deg); animation-timing-function: cubic-bezier(0.25, 0.85, 0.35, 1); }
  72%, 100% { transform: rotate(-43deg); }
}
@keyframes geLogoEggOnceBot {
  0% { transform: rotate(43deg); animation-timing-function: cubic-bezier(0.6, 0, 0.18, 1); }
  22%, 38% { transform: rotate(-5deg); animation-timing-function: cubic-bezier(0.25, 0.85, 0.35, 1); }
  72%, 100% { transform: rotate(43deg); }
}
@keyframes geLogoEggOnceSeal {
  0% { opacity: 0; }
  21% { opacity: 1; }
  39% { opacity: 0; }
  100% { opacity: 0; }
}
@keyframes geLogoEggOnceEyeOrb {
  0% { transform: rotate(0deg); animation-timing-function: cubic-bezier(0.6, 0, 0.18, 1); }
  22%, 38% { transform: rotate(9deg); animation-timing-function: cubic-bezier(0.25, 0.85, 0.35, 1); }
  72%, 100% { transform: rotate(0deg); }
}
@keyframes geLogoEggOnceEyeSq {
  0%, 17%, 42%, 100% { transform: scale(1, 1); }
  29% { transform: scale(1.14, 0.66); }
}
@keyframes geLogoEggOnceGulp {
  0%, 19%, 42%, 100% { transform: scale(1, 1); }
  29% { transform: scale(1.05, 0.95); }
}
@keyframes geLogoEggOnceEatTrack {
  0% { transform: translateX(0px); animation-timing-function: cubic-bezier(0.55, 0.05, 0.85, 0.45); }
  24%, 100% { transform: translateX(-71px); }
}
@keyframes geLogoEggOnceEatAppear {
  0%, 10% { transform: scale(1); opacity: 1; animation-timing-function: cubic-bezier(0.45, 0, 0.85, 0.5); }
  24%, 100% { transform: scale(0.28); opacity: 0; }
}
@keyframes geLogoEggOnceSpawnTrack {
  0%, 42% { transform: translateX(51px); animation-timing-function: cubic-bezier(0.22, 0.82, 0.32, 1); }
  94%, 100% { transform: translateX(0px); }
}
@keyframes geLogoEggOnceSpawnAppear {
  0%, 42% { transform: scale(0.05); opacity: 0; animation-timing-function: cubic-bezier(0.22, 0.82, 0.32, 1); }
  88%, 100% { transform: scale(1); opacity: 1; }
}

/* Reduced motion: slow continuous loaders proportionally (2.5x) to preserve exact phase alignment */
@media (prefers-reduced-motion: reduce) {
  .ge-logo-anim-grid .oa-rotor { animation-duration: 8s; }
  .ge-logo-anim-grid .q-tl,
  .ge-logo-anim-grid .q-tr,
  .ge-logo-anim-grid .q-bl,
  .ge-logo-anim-grid .q-br { animation-duration: 2s; }

  .ge-logo-anim-pass .id-half-l,
  .ge-logo-anim-pass .id-half-r,
  .ge-logo-anim-pass .id-bar-1 { animation-duration: 4.5s; }
  .ge-logo-anim-pass .id-bar-2 { animation-duration: 4.5s; animation-delay: 0.2s; }

  .ge-logo-anim-flask .rd-glass-tilt { animation-duration: 6s; }
  .ge-logo-anim-flask .rd-grav-plane { animation-duration: 6s; animation-delay: -5.55s; }

  .ge-logo-anim-egg .pac-top,
  .ge-logo-anim-egg .pac-bot,
  .ge-logo-anim-egg .pac-seal,
  .ge-logo-anim-egg .pac-eye-orbit,
  .ge-logo-anim-egg .pac-eye,
  .ge-logo-anim-egg .pac-wrap { animation-duration: 3.125s; }
  .ge-logo-anim-egg .egg-track-1,
  .ge-logo-anim-egg .egg-appear-1 { animation-duration: 6.25s; animation-delay: -1.75s; }
  .ge-logo-anim-egg .egg-track-2,
  .ge-logo-anim-egg .egg-appear-2 { animation-duration: 6.25s; animation-delay: -4.875s; }
}
</style>

<style>
@layer ge.tokens {
  :root {
    --ge-logo-indigo: #4f46e5;
    --ge-logo-gold: #e3ac52;
  }
  [data-theme='dark'] {
    --ge-logo-indigo: #6366f1;
    --ge-logo-gold: #e8b861;
  }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme='light']) {
      --ge-logo-indigo: #6366f1;
      --ge-logo-gold: #e8b861;
    }
  }
}
</style>

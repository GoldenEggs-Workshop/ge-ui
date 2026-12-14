import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

function readStored(key) {
  if (typeof localStorage === 'undefined') return ''
  try {
    const val = localStorage.getItem(key)
    return val === 'dark' || val === 'light' ? val : ''
  } catch {
    return ''
  }
}

function systemPrefersDark() {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function applyTheme(value) {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.theme = value === 'dark' ? 'dark' : 'light'
}

export function useTheme(storageKey = 'ge-ui-theme') {
  const initial = readStored(storageKey) || (systemPrefersDark() ? 'dark' : 'light')
  const theme = ref(initial)
  const isDark = computed(() => theme.value === 'dark')

  applyTheme(theme.value)

  watch(theme, (val) => {
    applyTheme(val)
  })

  function setTheme(next, persist = true) {
    const normalized = next === 'dark' ? 'dark' : 'light'
    theme.value = normalized
    if (persist && typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(storageKey, normalized)
      } catch {
        // ignore storage quota errors
      }
    }
  }

  function toggleTheme() {
    setTheme(theme.value === 'dark' ? 'light' : 'dark', true)
  }

  let mq = null
  function onSystemChange(e) {
    if (!readStored(storageKey)) {
      theme.value = e.matches ? 'dark' : 'light'
    }
  }

  onMounted(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      mq = window.matchMedia('(prefers-color-scheme: dark)')
      mq.addEventListener?.('change', onSystemChange)
    }
  })

  onBeforeUnmount(() => {
    mq?.removeEventListener?.('change', onSystemChange)
  })

  return { theme, isDark, setTheme, toggleTheme }
}

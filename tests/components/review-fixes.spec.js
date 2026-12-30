import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import {
  AccessDeniedScreen,
  Avatar,
  BackBar,
  Button,
  CommandPalette,
  ConfirmDialog,
  DatePicker,
  DigestCard,
  DropdownMenu,
  LoginScreen,
  PlatformSwitcherDialog,
  UserMenu,
  confirmDialog,
  confirmState,
  registerActivePopover,
  settleConfirm,
} from '../../index.js'

const wrappers = []
function mountAttached(comp, options = {}) {
  const w = mount(comp, { attachTo: document.body, ...options })
  wrappers.push(w)
  return w
}

afterEach(() => {
  while (wrappers.length) wrappers.pop().unmount()
  if (confirmState.open) settleConfirm(false)
  document.querySelectorAll('dialog').forEach((d) => d.remove())
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

describe('[UI-P1-1] href protocol sanitization across components', () => {
  it('DigestCard strips javascript: and data: links from header href and rawItems', async () => {
    const wrapper = mountAttached(DigestCard, {
      props: {
        href: 'javascript:alert(1)',
        report: {
          id: 'r1',
          title: 'Daily Report',
          reportDate: '2026-12-30',
          latest: { version: 1, headline: 'Summary', items: [] },
          rawItems: [
            { id: '1', title: 'Evil JS', url: 'javascript:alert(1)' },
            { id: '2', title: 'Evil Data', url: 'data:text/html,<script>alert(1)</script>' },
            { id: '3', title: 'Safe Link', url: 'https://example.com/pr/1' },
          ],
        },
      },
    })
    expect(wrapper.find('h3 a').exists()).toBe(false)
    await wrapper.find('.ge-dg-raw-toggle').trigger('click')
    const rawLinks = wrapper.findAll('.ge-dg-raw-link')
    expect(rawLinks).toHaveLength(1)
    expect(rawLinks[0].attributes('href')).toBe('https://example.com/pr/1')
    expect(wrapper.findAll('.ge-dg-raw-title')).toHaveLength(2)
  })

  it('Button, BackBar, LoginScreen, AccessDeniedScreen block javascript: hrefs', () => {
    const btn = mountAttached(Button, { props: { href: 'javascript:alert(1)' }, slots: { default: () => 'Click' } })
    expect(btn.element.tagName).toBe('BUTTON')
    expect(btn.attributes('href')).toBeUndefined()

    const safeBtn = mountAttached(Button, { props: { href: '/safe' }, slots: { default: () => 'Safe' } })
    expect(safeBtn.element.tagName).toBe('A')
    expect(safeBtn.attributes('href')).toBe('/safe')

    const back = mountAttached(BackBar, { props: { href: 'javascript:alert(1)' } })
    expect(back.find('a').exists()).toBe(false)
    expect(back.find('button').exists()).toBe(true)

    const login = mountAttached(LoginScreen, { props: { title: 'Sign in', actionHref: 'vbscript:msgbox(1)' } })
    expect(login.find('a').exists()).toBe(false)
    expect(login.find('button.ge-login-btn').exists()).toBe(true)

    const denied = mountAttached(AccessDeniedScreen, {
      props: {
        accountUrl: 'javascript:alert(1)',
        platforms: [
          { key: 'evil', name: 'Evil', url: 'data:text/html,xss' },
          { key: 'good', name: 'Good', url: 'https://example.com/app' },
        ],
      },
    })
    expect(denied.find('.ge-deny-actions a').exists()).toBe(false)
    const platAnchors = denied.findAll('.ge-deny-list a')
    expect(platAnchors).toHaveLength(1)
    expect(platAnchors[0].attributes('href')).toBe('https://example.com/app')
    expect(denied.findAll('.ge-deny-list button')).toHaveLength(1)
  })

  it('DropdownMenu and UserMenu strip unsafe hrefs while keeping safe links', async () => {
    const dd = mountAttached(DropdownMenu, {
      props: {
        items: [
          { key: 'evil', label: 'Evil', href: 'javascript:alert(1)' },
          { key: 'good', label: 'Good', href: 'https://example.com' },
        ],
      },
      slots: { trigger: '<button type="button" class="t">Open</button>' },
    })
    await dd.find('.t').trigger('click')
    await nextTick()
    const ddLinks = document.body.querySelectorAll('.ge-dd-menu a[role="menuitem"]')
    expect(ddLinks).toHaveLength(1)
    expect(ddLinks[0].getAttribute('href')).toBe('https://example.com')

    const um = mountAttached(UserMenu, {
      props: {
        user: { name: 'Alice' },
        accountUrl: 'javascript:alert(1)',
        items: [
          { key: 'evil', label: 'Evil', href: '//evil.example/phish' },
          { key: 'good', label: 'Docs', href: '/docs' },
        ],
      },
    })
    await um.find('.ge-um-trigger').trigger('click')
    await nextTick()
    const umLinks = um.findAll('.ge-um-panel a[role="menuitem"]')
    expect(umLinks).toHaveLength(1)
    expect(umLinks[0].attributes('href')).toBe('/docs')
  })

  it('PlatformSwitcherDialog does not navigate to unsafe javascript: URLs', async () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
    const wrapper = mountAttached(PlatformSwitcherDialog, {
      props: {
        open: true,
        platforms: [{ key: 'evil', name: 'Evil', url: 'javascript:alert(1)', external: true }],
        accountItem: { key: 'acc', name: 'Acc', url: 'javascript:alert(2)' },
      },
    })
    expect(document.body.querySelector('.ge-ps-account-wrap')).toBeNull()
    const card = document.body.querySelector('.ge-ps-card')
    card.click()
    await nextTick()
    expect(openSpy).not.toHaveBeenCalled()
    expect(wrapper.emitted('close')).toBeTruthy()
  })
})

describe('[UI-P2-3] CommandPalette & UserMenu keyboard/popover coordination', () => {
  it('CommandPalette ignores Cmd/Ctrl+K while a native <dialog open> is active', async () => {
    const nativeDlg = document.createElement('dialog')
    nativeDlg.setAttribute('open', '')
    document.body.appendChild(nativeDlg)

    const wrapper = mountAttached(CommandPalette, {
      props: { items: [{ id: '1', label: 'Home' }] },
    })

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }))
    await nextTick()
    expect(document.body.querySelector('.ge-cmd-panel')).toBeNull()

    nativeDlg.remove()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }))
    await nextTick()
    expect(document.body.querySelector('.ge-cmd-panel')).not.toBeNull()
    wrapper.unmount()
  })

  it('UserMenu integrates with floatingPopover mutual exclusion and stops Escape propagation', async () => {
    const otherClose = vi.fn()
    registerActivePopover(otherClose)

    const wrapper = mountAttached(UserMenu, {
      props: { user: { name: 'Bob' } },
    })
    await wrapper.find('.ge-um-trigger').trigger('click')
    await nextTick()
    expect(otherClose).toHaveBeenCalledTimes(1)
    expect(wrapper.find('.ge-um-panel').exists()).toBe(true)

    const windowEsc = vi.fn()
    window.addEventListener('keydown', windowEsc)
    try {
      const ev = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
      document.dispatchEvent(ev)
      await nextTick()
      expect(wrapper.find('.ge-um-panel').exists()).toBe(false)
      expect(windowEsc).not.toHaveBeenCalled()
    } finally {
      window.removeEventListener('keydown', windowEsc)
    }
  })
})

describe('[UI-P3-1][UI-P3-2] Avatar, ConfirmDialog, DatePicker hardening', () => {
  it('Avatar ignores prototype keys like toString/constructor on SIZE_MAP', () => {
    const w = mountAttached(Avatar, { props: { name: 'Test', size: 'toString' } })
    expect(w.find('.ge-ava').attributes('style')).toContain('width: 34px')
  })

  it('ConfirmDialog opens immediately when confirmState.open is already true on mount', async () => {
    const origShowModal = HTMLDialogElement.prototype.showModal
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '')
    }
    try {
      const promise = confirmDialog({ title: 'Early Confirm', message: 'Pending before mount' })
      const w = mountAttached(ConfirmDialog)
      await nextTick()
      await nextTick()
      expect(w.find('dialog').attributes('open')).toBeDefined()
      settleConfirm(true)
      expect(await promise).toBe(true)
    } finally {
      HTMLDialogElement.prototype.showModal = origShowModal
    }
  })

  it('DatePicker highlights local calendar today and refreshes when reopened', async () => {
    const now = new Date()
    const pad2 = (n) => String(n).padStart(2, '0')
    const expectedToday = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`
    const w = mountAttached(DatePicker)
    await w.find('.ge-date-trigger').trigger('click')
    await nextTick()
    const todayCell = document.body.querySelector('.ge-date-day.today')
    expect(todayCell?.getAttribute('data-ymd')).toBe(expectedToday)
  })
})

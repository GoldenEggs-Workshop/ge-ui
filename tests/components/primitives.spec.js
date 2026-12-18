import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import { mount } from '@vue/test-utils'
import {
  AppShell,
  Avatar,
  BootScreen,
  BrandLogo,
  Button,
  Checkbox,
  ConfigProvider,
  ConflictResolver,
  EmptyState,
  FormField,
  Input,
  Pagination,
  PlatformSwitcherDialog,
  SearchInput,
  Skeleton,
  Switch,
  Textarea,
} from '@goldeneggs/ui'

afterEach(() => {
  document.body.innerHTML = ''
  delete document.documentElement.dataset.theme
})

describe('Button', () => {
  it('renders native <button> with variant, size, icon, and click emission', async () => {
    const wrapper = mount(Button, {
      props: { variant: 'filled', size: 'sm', icon: 'add', block: true },
      slots: { default: 'Create' },
    })

    const btn = wrapper.find('button')
    expect(btn.exists()).toBe(true)
    expect(btn.attributes('type')).toBe('button')
    expect(btn.classes()).toContain('ge-btn')
    expect(btn.classes()).toContain('filled')
    expect(btn.classes()).toContain('sm')
    expect(btn.classes()).toContain('ge-btn-block')
    expect(btn.text()).toContain('add')
    expect(btn.text()).toContain('Create')

    await btn.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('renders <a> when href is provided and adds noopener noreferrer for _blank', async () => {
    const wrapper = mount(Button, {
      props: { href: 'https://example.com', target: '_blank', variant: 'tonal', size: 'lg' },
      slots: { default: 'Docs' },
    })

    expect(wrapper.find('button').exists()).toBe(false)
    const link = wrapper.find('a')
    expect(link.exists()).toBe(true)
    expect(link.attributes('href')).toBe('https://example.com')
    expect(link.attributes('target')).toBe('_blank')
    expect(link.attributes('rel')).toBe('noopener noreferrer')
    expect(link.classes()).toContain('tonal')
    expect(link.classes()).toContain('lg')

    await link.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('supports all variants, sizes, and iconOnly mode', () => {
    for (const variant of ['filled', 'tonal', 'outlined', 'text', 'danger', 'danger-filled']) {
      const w = mount(Button, { props: { variant }, slots: { default: variant } })
      expect(w.find('button').classes()).toContain(variant)
    }
    for (const size of ['xs', 'sm', 'lg']) {
      const w = mount(Button, { props: { size }, slots: { default: size } })
      expect(w.find('button').classes()).toContain(size)
    }
    const iconBtn = mount(Button, {
      props: { iconOnly: true, icon: 'settings', variant: 'tonal', ariaLabel: 'Settings' },
    })
    expect(iconBtn.find('button').classes()).toContain('ge-icon-btn')
    expect(iconBtn.find('button').classes()).toContain('ge-icon-btn-tonal')
    expect(iconBtn.find('button').attributes('aria-label')).toBe('Settings')
  })

  it('disables interaction and renders spinner when loading or disabled', async () => {
    const loadingBtn = mount(Button, {
      props: { variant: 'danger-filled', loading: true, icon: 'delete' },
      slots: { default: 'Deleting' },
    })

    const btn = loadingBtn.find('button')
    expect(btn.attributes('disabled')).toBeDefined()
    expect(btn.attributes('aria-busy')).toBe('true')
    expect(btn.classes()).toContain('is-loading')
    expect(btn.find('.ge-btn-spin').exists()).toBe(true)
    expect(btn.find('.ms').exists()).toBe(false)

    await btn.trigger('click')
    expect(loadingBtn.emitted('click')).toBeUndefined()

    const disabledLink = mount(Button, {
      props: { href: 'https://example.com', disabled: true },
      slots: { default: 'Blocked' },
    })
    const a = disabledLink.find('a')
    expect(a.attributes('href')).toBeUndefined()
    expect(a.attributes('aria-disabled')).toBe('true')
    expect(a.attributes('tabindex')).toBe('-1')
    await a.trigger('click')
    expect(disabledLink.emitted('click')).toBeUndefined()
  })
})

describe('Input', () => {
  it('supports v-model updates, clearable button, invalid state, and disabled blocking', async () => {
    const wrapper = mount(Input, {
      props: {
        modelValue: 'hello',
        clearable: true,
        invalid: true,
        placeholder: 'Type here',
        prefixIcon: 'mail',
      },
    })

    expect(wrapper.classes()).toContain('is-invalid')
    const input = wrapper.find('input')
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(input.element.value).toBe('hello')

    await input.setValue('world')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['world'])
    expect(wrapper.emitted('input')?.[0]?.[0]).toBe('world')

    const clearBtn = wrapper.find('.ge-inp-clear')
    expect(clearBtn.exists()).toBe(true)
    await clearBtn.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([''])
    expect(wrapper.emitted('clear')).toHaveLength(1)

    await wrapper.setProps({ disabled: true, modelValue: 'locked' })
    expect(wrapper.classes()).toContain('is-disabled')
    expect(wrapper.find('input').attributes('disabled')).toBeDefined()
    expect(wrapper.find('.ge-inp-clear').exists()).toBe(false)
  })

  it('falls back disallowed native picker types to text', () => {
    const wrapper = mount(Input, { props: { type: 'date' } })
    expect(wrapper.find('input').attributes('type')).toBe('text')
  })
})

describe('Textarea', () => {
  it('binds v-model and displays character count with maxlength overflow detection', async () => {
    const wrapper = mount(Textarea, {
      props: { modelValue: 'abc', showCount: true, maxlength: 5 },
    })

    const ta = wrapper.find('textarea')
    expect(ta.element.value).toBe('abc')
    expect(wrapper.find('.ge-ta-count').text()).toBe('3 / 5')
    expect(wrapper.find('.ge-ta-count').classes()).not.toContain('is-over')

    await ta.setValue('hello!')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['hello!'])

    await wrapper.setProps({ modelValue: '123456' })
    expect(wrapper.find('.ge-ta-count').text()).toBe('6 / 5')
    expect(wrapper.find('.ge-ta-count').classes()).toContain('is-over')
  })
})

describe('Checkbox', () => {
  it('toggles single boolean mode and blocks when disabled', async () => {
    const wrapper = mount(Checkbox, {
      props: { modelValue: false, label: 'Agree' },
    })

    const input = wrapper.find('input[type="checkbox"]')
    expect(input.element.checked).toBe(false)
    await input.setValue(true)
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([true])
    expect(wrapper.emitted('change')?.[0]?.[0]).toBe(true)

    await wrapper.setProps({ disabled: true })
    expect(wrapper.classes()).toContain('is-disabled')
    expect(input.attributes('disabled')).toBeDefined()
    await input.trigger('change')
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
  })

  it('adds and removes items in array multi-select mode', async () => {
    const wrapper = mount(Checkbox, {
      props: { modelValue: ['a'], value: 'b', label: 'Option B' },
    })

    const input = wrapper.find('input[type="checkbox"]')
    expect(input.element.checked).toBe(false)

    await input.setValue(true)
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['a', 'b']])

    await wrapper.setProps({ modelValue: ['a', 'b'] })
    expect(input.element.checked).toBe(true)
    await input.setValue(false)
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([['a']])
  })

  it('renders indeterminate state accurately', () => {
    const wrapper = mount(Checkbox, {
      props: { modelValue: false, indeterminate: true, ariaLabel: 'Select all' },
    })

    expect(wrapper.classes()).toContain('is-indeterminate')
    expect(wrapper.find('input').element.indeterminate).toBe(true)
    expect(wrapper.find('.ge-chk-ico').text()).toBe('remove')
  })
})

describe('FormField', () => {
  it('renders label, required asterisk, hint, and alert role on error', async () => {
    const wrapper = mount(FormField, {
      props: { label: 'Project Name', required: true, hint: 'Keep it concise', forId: 'proj-name' },
      slots: { default: '<input id="proj-name" />' },
    })

    expect(wrapper.find('label').attributes('for')).toBe('proj-name')
    expect(wrapper.find('.ge-ff-req').text()).toBe('*')
    expect(wrapper.find('.ge-ff-hint').text()).toBe('Keep it concise')
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)

    await wrapper.setProps({ error: 'Name is required' })
    expect(wrapper.classes()).toContain('has-error')
    expect(wrapper.find('.ge-ff-hint').exists()).toBe(false)
    const alert = wrapper.find('[role="alert"]')
    expect(alert.exists()).toBe(true)
    expect(alert.text()).toBe('Name is required')
  })
})

describe('Avatar', () => {
  it('renders image when src is set and falls back to initial on image error', async () => {
    const wrapper = mount(Avatar, {
      props: { src: 'https://example.com/avatar.png', name: 'alice', size: 'lg' },
    })

    expect(wrapper.find('img').exists()).toBe(true)
    expect(wrapper.classes()).not.toContain('is-fallback')
    expect(wrapper.attributes('style')).toContain('width: 44px')

    await wrapper.find('img').trigger('error')
    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.classes()).toContain('is-fallback')
    expect(wrapper.find('.ge-ava-ph').text()).toBe('A')

    await wrapper.setProps({ src: 'https://example.com/avatar-v2.png' })
    expect(wrapper.find('img').exists()).toBe(true)
    expect(wrapper.classes()).not.toContain('is-fallback')
  })
})

describe('Switch', () => {
  it('exposes role="switch" and toggles aria-checked on click', async () => {
    const Host = defineComponent({
      setup() {
        const checked = ref(false)
        return () =>
          h(Switch, {
            modelValue: checked.value,
            stateText: true,
            label: 'Auto sync',
            'onUpdate:modelValue': (v) => {
              checked.value = v
            },
          })
      },
    })

    const wrapper = mount(Host)
    const btn = wrapper.find('[role="switch"]')
    expect(btn.exists()).toBe(true)
    expect(btn.attributes('aria-checked')).toBe('false')
    expect(btn.text()).toContain('已关闭')

    await btn.trigger('click')
    expect(btn.attributes('aria-checked')).toBe('true')
    expect(btn.classes()).toContain('is-on')
    expect(btn.text()).toContain('已开启')
  })
})

describe('Skeleton', () => {
  it('renders single line and multi-line lines=3 with last line narrowed', () => {
    const single = mount(Skeleton, { props: { variant: 'pill', width: '120px', animated: false } })
    expect(single.findAll('.ge-skel')).toHaveLength(1)
    expect(single.find('.ge-skel').classes()).toContain('ge-skel-pill')
    expect(single.find('.ge-skel').classes()).toContain('is-static')
    expect(single.find('.ge-skel').attributes('aria-hidden')).toBe('true')

    const multi = mount(Skeleton, { props: { lines: 3 } })
    const rows = multi.findAll('.ge-skel')
    expect(multi.find('.ge-skel-lines').exists()).toBe(true)
    expect(rows).toHaveLength(3)
    expect(rows[0].attributes('style')).toContain('width: 100%')
    expect(rows[2].attributes('style')).toContain('width: 72%')
  })
})

describe('ConfigProvider i18n reactivity', () => {
  it('switches EmptyState, Pagination, ConflictResolver, and SearchInput DOM text dynamically from zh-CN to en-US', async () => {
    const Host = defineComponent({
      props: {
        locale: { type: String, default: 'zh-CN' },
      },
      setup(props) {
        return () =>
          h(
            ConfigProvider,
            { locale: props.locale, theme: 'dark' },
            {
              default: () => [
                h(EmptyState),
                h(Pagination, { page: 1, total: 35, pageSize: 10, showSizeChanger: true }),
                h(ConflictResolver, {
                  items: [{ key: 'title', label: 'Title', serverValue: 'Server', draftValue: 'Draft' }],
                }),
                h(SearchInput, { modelValue: 'abc' }),
              ],
            },
          )
      },
    })

    const wrapper = mount(Host, { props: { locale: 'zh-CN' } })
    expect(document.documentElement.dataset.theme).toBe('dark')

    // Assert initial Chinese copy
    expect(wrapper.find('.ge-empty-title').text()).toBe('暂无数据')
    expect(wrapper.find('.ge-pg-summary').text()).toBe('第 1–10 条，共 35 条')
    expect(wrapper.find('.ge-pg-pages').attributes('aria-label')).toBe('分页导航')
    expect(wrapper.find('.ge-conflict-head strong').text()).toContain('远端更新')
    const zhBtns = wrapper.findAll('.ge-conflict-acts button').map((b) => b.text())
    expect(zhBtns).toEqual(['采用新值', '保留我的修改'])
    expect(wrapper.find('.ge-search-in').attributes('placeholder')).toBe('搜索…')
    expect(wrapper.find('.ge-search-clear').attributes('aria-label')).toBe('清空搜索')

    // Dynamically switch to English
    await wrapper.setProps({ locale: 'en-US' })

    expect(wrapper.find('.ge-empty-title').text()).toBe('No data')
    expect(wrapper.find('.ge-pg-summary').text()).toBe('1–10 of 35')
    expect(wrapper.find('.ge-pg-pages').attributes('aria-label')).toBe('Pagination')
    expect(wrapper.find('.ge-conflict-head strong').text()).toContain('Remote changes')
    const enBtns = wrapper.findAll('.ge-conflict-acts button').map((b) => b.text())
    expect(enBtns).toEqual(['Use server', 'Keep mine'])
    expect(wrapper.find('.ge-search-in').attributes('placeholder')).toBe('Search…')
    expect(wrapper.find('.ge-search-clear').attributes('aria-label')).toBe('Clear search')
  })
})

describe('BrandLogo & BootScreen', () => {
  it('renders all 4 geometric variants statically with transparent SVG masks and maps legacy pad -> flask', () => {
    const grid = mount(BrandLogo, { props: { variant: 'grid', size: 24, label: 'Workspace' } })
    const gridSvg = grid.find('svg.ge-brand-mark')
    expect(gridSvg.attributes('width')).toBe('24')
    expect(gridSvg.attributes('role')).toBe('img')
    expect(gridSvg.attributes('aria-label')).toBe('Workspace')
    expect(gridSvg.findAll('path')).toHaveLength(4)
    expect(gridSvg.classes()).not.toContain('ge-brand-mark--animated')

    const pass = mount(BrandLogo, { props: { variant: 'pass', size: 32 } })
    expect(pass.find('svg').attributes('aria-hidden')).toBe('true')
    expect(pass.findAll('mask')).toHaveLength(2)

    const flask = mount(BrandLogo, { props: { variant: 'flask' } })
    expect(flask.findAll('mask')).toHaveLength(1)
    expect(flask.findAll('path.bl-indigo')).toHaveLength(1)

    const padAlias = mount(BrandLogo, { props: { variant: 'pad' } })
    expect(padAlias.findAll('path.bl-indigo')).toHaveLength(1)
    expect(padAlias.findAll('mask')).toHaveLength(1)

    const egg = mount(BrandLogo, { props: { variant: 'egg' } })
    expect(egg.findAll('mask')).toHaveLength(1)
    expect(egg.findAll('path.bl-gold')).toHaveLength(1)
  })

  it('renders looping SVG+CSS loader structures when animated=true and respects cutout override', () => {
    const cases = [
      { variant: 'grid', cls: 'ge-logo-anim-grid', inner: '.oa-rotor' },
      { variant: 'pass', cls: 'ge-logo-anim-pass', inner: '.id-half-l' },
      { variant: 'flask', cls: 'ge-logo-anim-flask', inner: '.rd-grav-plane' },
      { variant: 'egg', cls: 'ge-logo-anim-egg', inner: '.pac-seal' },
    ]
    for (const c of cases) {
      const w = mount(BrandLogo, { props: { variant: c.variant, animated: true, cutout: '#141413' } })
      const svg = w.find('svg.ge-brand-mark')
      expect(svg.classes()).toContain('ge-brand-mark--animated')
      expect(svg.classes()).toContain(c.cls)
      expect(svg.find(c.inner).exists()).toBe(true)
      expect(svg.attributes('style')).toContain('--ge-logo-cutout: #141413')
    }

    const eggAnim = mount(BrandLogo, { props: { variant: 'egg', animated: true } })
    expect(eggAnim.find('.egg-track-1').exists()).toBe(true)
    expect(eggAnim.find('.egg-track-2').exists()).toBe(true)

    const flaskAnim = mount(BrandLogo, { props: { variant: 'flask', animated: true } })
    expect(flaskAnim.find('clipPath').exists()).toBe(true)
  })

  it('passes size, variant, and animated to #default slot', () => {
    let slotProps = null
    const w = mount(BrandLogo, {
      props: { variant: 'pad', size: 40, animated: true },
      slots: {
        default: (p) => {
          slotProps = p
          return h('span', { class: 'custom-mark' }, 'custom')
        },
      },
    })
    expect(w.find('.custom-mark').exists()).toBe(true)
    expect(slotProps).toEqual({ size: 40, variant: 'flask', animated: true, playing: true })
  })

  it('plays one full animation cycle on hover / playTrigger / play() and returns cleanly to static', async () => {
    vi.useFakeTimers()
    try {
      const w = mount(BrandLogo, { props: { variant: 'egg', playOnHover: true } })
      expect(w.find('svg').classes()).not.toContain('ge-logo-once-egg')
      await w.find('svg').trigger('mouseenter')
      expect(w.find('svg').classes()).toContain('ge-logo-once-egg')
      expect(w.find('svg').classes()).toContain('ge-brand-mark--animated')
      expect(w.find('.pac-seal').exists()).toBe(true)
      vi.advanceTimersByTime(1350)
      await w.vm.$nextTick()
      expect(w.find('svg').classes()).not.toContain('ge-logo-once-egg')
      expect(w.findAll('mask')).toHaveLength(1)

      const w2 = mount(BrandLogo, { props: { variant: 'flask', playTrigger: 0 } })
      await w2.setProps({ playTrigger: 1 })
      expect(w2.find('svg').classes()).toContain('ge-logo-once-flask')
      vi.advanceTimersByTime(2000)
      await w2.vm.$nextTick()
      expect(w2.find('svg').classes()).not.toContain('ge-logo-once-flask')

      w2.vm.play()
      await w2.vm.$nextTick()
      expect(w2.find('svg').classes()).toContain('ge-logo-once-flask')
    } finally {
      vi.useRealTimers()
    }
  })

  it('AppShell and PlatformSwitcherDialog trigger one-shot BrandLogo animation on hover', async () => {
    vi.useFakeTimers()
    try {
      const shell = mount(AppShell, {
        props: { appName: 'Workspace', logo: 'grid', navItems: [{ key: 'home', label: 'Home', icon: 'home' }] },
      })
      await shell.find('.ge-brand-btn').trigger('mouseenter')
      expect(shell.find('.ge-brand-btn svg.ge-brand-mark').classes()).toContain('ge-logo-once-grid')

      const sw = mount(PlatformSwitcherDialog, {
        props: {
          open: true,
          platforms: [{ key: 'rd', name: 'RD', logo: 'flask', url: '#rd' }],
          accountItem: { key: 'id', name: 'ID', logo: 'pass', url: '#id' },
        },
        attachTo: document.body,
      })
      const platBtn = document.body.querySelector('.ge-ps-list .ge-ps-card')
      platBtn.dispatchEvent(new MouseEvent('mouseenter'))
      await sw.vm.$nextTick()
      expect(platBtn.querySelector('svg.ge-brand-mark')?.classList.contains('ge-logo-once-flask')).toBe(true)

      const accBtn = document.body.querySelector('.ge-ps-account-card')
      accBtn.dispatchEvent(new MouseEvent('mouseenter'))
      await sw.vm.$nextTick()
      expect(accBtn.querySelector('svg.ge-brand-mark')?.classList.contains('ge-logo-once-pass')).toBe(true)
      sw.unmount()
    } finally {
      vi.useRealTimers()
    }
  })

  it('BootScreen defaults to animated=true, size=48 and allows disabling animation', () => {
    const def = mount(BootScreen, { props: { logo: 'flask', label: 'Loading workspace…' } })
    expect(def.find('.ge-boot-label').text()).toBe('Loading workspace…')
    const svg = def.find('svg.ge-brand-mark')
    expect(svg.attributes('width')).toBe('48')
    expect(svg.classes()).toContain('ge-brand-mark--animated')
    expect(svg.classes()).toContain('ge-logo-anim-flask')

    const stat = mount(BootScreen, { props: { logo: 'pass', animated: false, size: 36 } })
    const staticSvg = stat.find('svg.ge-brand-mark')
    expect(staticSvg.attributes('width')).toBe('36')
    expect(staticSvg.classes()).not.toContain('ge-brand-mark--animated')
  })

  it('PlatformSwitcherDialog renders BrandLogo on accountItem when logo is provided', () => {
    const w = mount(PlatformSwitcherDialog, {
      props: {
        open: true,
        platforms: [{ key: 'a', name: 'Workspace', logo: 'grid', url: '#a' }],
        accountItem: { key: 'id', name: 'Account', logo: 'pass', url: '#id' },
      },
      attachTo: document.body,
    })
    const accountIco = document.body.querySelector('.ge-ps-account-ico')
    expect(accountIco?.querySelector('svg.ge-brand-mark')).not.toBeNull()
    w.unmount()
  })
})

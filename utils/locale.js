import { computed, inject, provide } from 'vue'

export const LOCALE_KEY = Symbol('ge-ui-locale')

export const zhCN = {
  code: 'zh-CN',
  common: {
    close: '关闭',
    cancel: '取消',
    confirm: '确认',
    save: '保存',
    reset: '重置',
    clear: '清除',
    refresh: '刷新',
    search: '搜索',
    back: '返回',
    more: '更多',
    empty: '暂无数据',
    loading: '加载中…',
    selectedCount: (n) => `已选 ${n} 项`,
  },
  select: {
    placeholder: '请选择',
    searchPlaceholder: '搜索选项…',
    empty: '无匹配选项',
  },
  datePicker: {
    placeholder: '选择日期',
    today: '今天',
    clear: '清除',
    prevMonth: '上个月',
    nextMonth: '下个月',
    weekdays: ['一', '二', '三', '四', '五', '六', '日'],
    monthTitle: (year, month) => `${year}年 ${month}月`,
  },
  timePicker: {
    placeholder: '选择时间',
    hour: '时',
    minute: '分',
  },
  switch: {
    on: '已开启',
    off: '已关闭',
  },
  search: {
    placeholder: '搜索…',
    clear: '清空搜索',
  },
  filter: {
    groupLabel: '筛选',
  },
  pagination: {
    prev: '上一页',
    next: '下一页',
    summary: (start, end, total) => `第 ${start}–${end} 条，共 ${total} 条`,
    pageSize: (n) => `${n} 条/页`,
    navLabel: '分页导航',
  },
  table: {
    emptyTitle: '暂无数据',
    emptyFilteredTitle: '没有匹配的记录',
    selectAll: '全选当前页',
    selectRow: '选择该行',
    memberColumn: '成员',
    searchPlaceholder: '搜索成员姓名…',
    refresh: '刷新列表',
  },
  commandPalette: {
    placeholder: '输入关键字快速跳转…',
    empty: '没有找到匹配项',
    hintSelect: '选择',
    hintConfirm: '确认',
    hintClose: '关闭',
  },
  conflict: {
    title: '以下字段在编辑期间收到了远端更新，请选择后再保存',
    serverLabel: '服务端最新值',
    draftLabel: '你的草稿',
    acceptServer: '采用新值',
    keepDraft: '保留我的修改',
  },
  shell: {
    breadcrumbLabel: '面包屑导航',
    collapseSidebar: '收起侧栏',
    expandSidebar: '展开侧栏',
    searchLabel: '速搜',
    lightMode: '切换浅色模式',
    darkMode: '切换深色模式',
    switchPlatform: '切换应用',
    logout: '退出登录',
    accountCenter: '账号中心',
  },
  settings: {
    backLabel: '全部设置',
    navLabel: '设置分类',
  },
  notifications: {
    title: '通知中心',
    triggerLabel: '通知',
    allTab: '全部',
    actionTab: '待处理',
    infoTab: '动态与历史',
    markAll: '全部已读',
    empty: '暂无通知',
    emptyAction: '暂无待处理事项',
    emptyInfo: '暂无动态记录',
    emptyBySource: (label) => `暂无${label}通知`,
    actionTag: '需处理',
    warningTag: '注意',
    resolvedTag: '已处理',
    viewAction: '查看',
    markReadFailed: '标记已读失败，请稍后重试',
    markAllFailed: '全部已读失败，请稍后重试',
    browserPrompt: '开启桌面通知',
    browserBlocked: '浏览器已阻止桌面通知',
    justNow: '刚刚',
    minutesAgo: (m) => `${m} 分钟前`,
    hoursAgo: (h) => `${h} 小时前`,
    monthDay: (m, d) => `${m}月${d}日`,
  },
  digest: {
    title: '摘要报告',
    emptyTitle: '暂无摘要报告',
    generateLabel: '生成报告',
    generatingLabel: '生成中…',
    queuedLabel: '排队中',
    runningLabel: '正在生成中',
    elapsedLabel: (s) => `已耗时 ${s}`,
    stages: {
      queued: '排队等待中',
      collecting: '正在采集记录',
      thinking: '正在深度整理',
      writing: '正在撰写摘要',
      saving: '正在保存结果',
    },
    reviseLabel: '修订',
    revisingLabel: '修订中…',
    historyLabel: '历史版本',
    rawToggle: (n) => `原始活动明细 (${n})`,
    showMore: (n) => `查看更早 ${n} 份报告`,
    showLess: '收起更早报告',
    reviseDialogTitle: '修订报告',
    revisePlaceholder: '输入修订建议或补充事实…',
    reviseRequired: '请填写修订意见',
    generateDialogTitle: '生成报告',
    dateLabel: '目标日期',
    loadVersionsFailed: '加载历史版本失败',
    contributorsLabel: '参与成员',
    gapsLabel: '风险与待确认',
    noReportForDate: (date) => `${date} · 尚未生成报告`,
    pendingRevisionLabel: '已暂存待处理修订',
    pendingRevisionEdit: '编辑暂存',
    pendingRevisionCancel: '撤回暂存',
  },
  heatmap: {
    ariaLabel: '按日活跃记录',
    activeLabel: '有记录',
    inactiveLabel: '无记录',
    weekdays: ['一', '二', '三', '四', '五', '六', '日'],
    months: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
    summary: (active, weeks) => `近 ${weeks} 周 · ${active} 天有记录`,
  },
  accessDenied: {
    title: '暂无访问权限',
    message: '你当前账号尚未开通此工作区访问权限，请联系管理员处理。',
    accountLabel: '前往账号中心',
    logoutLabel: '退出登录',
  },
  login: {
    actionLabel: '立即登录',
  },
  platformSwitcher: {
    title: '切换工作区',
    currentBadge: '当前',
  },
}

export const enUS = {
  code: 'en-US',
  common: {
    close: 'Close',
    cancel: 'Cancel',
    confirm: 'Confirm',
    save: 'Save',
    reset: 'Reset',
    clear: 'Clear',
    refresh: 'Refresh',
    search: 'Search',
    back: 'Back',
    more: 'More',
    empty: 'No data',
    loading: 'Loading…',
    selectedCount: (n) => `${n} selected`,
  },
  select: {
    placeholder: 'Select…',
    searchPlaceholder: 'Search options…',
    empty: 'No matching options',
  },
  datePicker: {
    placeholder: 'Select date',
    today: 'Today',
    clear: 'Clear',
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
    weekdays: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
    monthTitle: (year, month) => `${year}-${String(month).padStart(2, '0')}`,
  },
  timePicker: {
    placeholder: 'Select time',
    hour: 'Hr',
    minute: 'Min',
  },
  switch: {
    on: 'On',
    off: 'Off',
  },
  search: {
    placeholder: 'Search…',
    clear: 'Clear search',
  },
  filter: {
    groupLabel: 'Filter',
  },
  pagination: {
    prev: 'Previous',
    next: 'Next',
    summary: (start, end, total) => `${start}–${end} of ${total}`,
    pageSize: (n) => `${n} / page`,
    navLabel: 'Pagination',
  },
  table: {
    emptyTitle: 'No records',
    emptyFilteredTitle: 'No matching records',
    selectAll: 'Select all on page',
    selectRow: 'Select row',
    memberColumn: 'Member',
    searchPlaceholder: 'Search members…',
    refresh: 'Refresh list',
  },
  commandPalette: {
    placeholder: 'Type to jump…',
    empty: 'No matches found',
    hintSelect: 'Navigate',
    hintConfirm: 'Select',
    hintClose: 'Close',
  },
  conflict: {
    title: 'Remote changes occurred while editing. Resolve each field before saving.',
    serverLabel: 'Latest on server',
    draftLabel: 'Your draft',
    acceptServer: 'Use server',
    keepDraft: 'Keep mine',
  },
  shell: {
    breadcrumbLabel: 'Breadcrumb',
    collapseSidebar: 'Collapse sidebar',
    expandSidebar: 'Expand sidebar',
    searchLabel: 'Search',
    lightMode: 'Switch to light mode',
    darkMode: 'Switch to dark mode',
    switchPlatform: 'Switch workspace',
    logout: 'Sign out',
    accountCenter: 'Account',
  },
  settings: {
    backLabel: 'All settings',
    navLabel: 'Settings sections',
  },
  notifications: {
    title: 'Notifications',
    triggerLabel: 'Notifications',
    allTab: 'All',
    actionTab: 'Action needed',
    infoTab: 'Updates & History',
    markAll: 'Mark all read',
    empty: 'No notifications',
    emptyAction: 'No action items',
    emptyInfo: 'No updates yet',
    emptyBySource: (label) => `No ${label} notifications`,
    actionTag: 'Action',
    warningTag: 'Warning',
    resolvedTag: 'Resolved',
    viewAction: 'View',
    markReadFailed: 'Failed to mark as read',
    markAllFailed: 'Failed to mark all as read',
    browserPrompt: 'Enable desktop notifications',
    browserBlocked: 'Browser notifications blocked',
    justNow: 'Just now',
    minutesAgo: (m) => `${m}m ago`,
    hoursAgo: (h) => `${h}h ago`,
    monthDay: (m, d) => `${m}/${d}`,
  },
  digest: {
    title: 'Digests',
    emptyTitle: 'No digests yet',
    generateLabel: 'Generate',
    generatingLabel: 'Generating…',
    queuedLabel: 'Queued',
    runningLabel: 'Generating',
    elapsedLabel: (s) => `${s} elapsed`,
    stages: {
      queued: 'Queued',
      collecting: 'Collecting activity',
      thinking: 'Analyzing',
      writing: 'Writing digest',
      saving: 'Saving',
    },
    reviseLabel: 'Revise',
    revisingLabel: 'Revising…',
    historyLabel: 'History',
    rawToggle: (n) => `Activity log (${n})`,
    showMore: (n) => `Show ${n} older reports`,
    showLess: 'Hide older reports',
    reviseDialogTitle: 'Revise digest',
    revisePlaceholder: 'Enter revision notes…',
    reviseRequired: 'Please enter revision notes',
    generateDialogTitle: 'Generate digest',
    dateLabel: 'Target date',
    loadVersionsFailed: 'Failed to load version history',
    contributorsLabel: 'Contributors',
    gapsLabel: 'Open items & risks',
    noReportForDate: (date) => `${date} · Not generated yet`,
    pendingRevisionLabel: 'Staged revision pending',
    pendingRevisionEdit: 'Edit staged',
    pendingRevisionCancel: 'Withdraw',
  },
  heatmap: {
    ariaLabel: 'Daily activity calendar',
    activeLabel: 'Active',
    inactiveLabel: 'No activity',
    weekdays: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    summary: (active, weeks) => `${active} active days · last ${weeks}w`,
  },
  accessDenied: {
    title: 'Access Restricted',
    message: 'Your account does not have access to this workspace yet.',
    accountLabel: 'Account Center',
    logoutLabel: 'Sign out',
  },
  login: {
    actionLabel: 'Sign in',
  },
  platformSwitcher: {
    title: 'Switch Workspace',
    currentBadge: 'Current',
  },
}

const FORBIDDEN_MERGE_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

function mergeLocale(base, override) {
  if (!override || typeof override !== 'object' || Array.isArray(override)) return base
  const out = { ...base }
  for (const [k, v] of Object.entries(override)) {
    if (FORBIDDEN_MERGE_KEYS.has(k)) continue
    if (
      v &&
      typeof v === 'object' &&
      !Array.isArray(v) &&
      Object.hasOwn(base, k) &&
      base[k] &&
      typeof base[k] === 'object' &&
      !Array.isArray(base[k])
    ) {
      out[k] = mergeLocale(base[k], v)
    } else if (v !== undefined) {
      out[k] = v
    }
  }
  return out
}

export function resolveLocale(input) {
  if (!input) return zhCN
  if (input === 'en' || input === 'en-US') return enUS
  if (input === 'zh' || input === 'zh-CN') return zhCN
  return mergeLocale(zhCN, input)
}

export function provideLocale(localeRefOrValue) {
  const resolved = computed(() => {
    const val = typeof localeRefOrValue === 'function'
      ? localeRefOrValue()
      : localeRefOrValue && typeof localeRefOrValue === 'object' && 'value' in localeRefOrValue
        ? localeRefOrValue.value
        : localeRefOrValue
    return resolveLocale(val)
  })
  provide(LOCALE_KEY, resolved)
  return resolved
}

const DEFAULT_LOCALE_REF = computed(() => zhCN)

export function useLocale() {
  return inject(LOCALE_KEY, DEFAULT_LOCALE_REF)
}

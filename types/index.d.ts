import type { DefineComponent, Directive, Plugin, Ref } from 'vue'

export interface SelectOption<T extends string | number | boolean = string> {
  value: T
  label?: string
  sub?: string
  disabled?: boolean
}

export interface PlatformItem {
  key: string
  name: string
  desc?: string
  url?: string
  color?: string
  icon?: string
  logo?: 'grid' | 'pad' | 'egg' | 'oa' | 'indie' | 'mini'
  external?: boolean
}

export interface ConfirmOptions {
  title?: string
  message?: string
  confirmText?: string
  cancelText?: string
  danger?: boolean
}

export interface PromptOptions extends ConfirmOptions {
  defaultValue?: string
  placeholder?: string
  multiline?: boolean
  required?: boolean
  maxLength?: number
}

export interface ConfirmState {
  open: boolean
  mode: 'confirm' | 'prompt'
  title: string
  message: string
  confirmText: string
  cancelText: string
  danger: boolean
  inputValue: string
  placeholder: string
  multiline: boolean
  required: boolean
  maxLength: number
}

export type ToastType = 'info' | 'success' | 'error'

export interface ToastAction {
  label: string
  run: () => void
}

export interface ToastOptions {
  type?: ToastType
  duration?: number
  action?: ToastAction | null
}

export interface ToastItem {
  id: number
  message: string
  type: ToastType
  action: ToastAction | null
}

export interface RealtimeConfig {
  url: string
  key: string
}

export interface LiveOptions {
  fallbackMs?: number
}

export interface PopoverPositionOptions {
  matchTriggerWidth?: boolean
  minWidth?: number
  gap?: number
}

export const M3Select: DefineComponent<{
  modelValue?: string | number | boolean
  options?: Array<SelectOption | string | number | boolean>
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  disabled?: boolean
  size?: 'md' | 'sm' | 'xs'
  inline?: boolean
  ariaLabel?: string
  searchable?: boolean | null
  id?: string
}>

export const M3DatePicker: DefineComponent<{
  modelValue?: string
  min?: string
  max?: string
  placeholder?: string
  todayText?: string
  clearText?: string
  clearable?: boolean
  disabled?: boolean
  inline?: boolean
  size?: 'md' | 'sm'
  ariaLabel?: string
}>

export const M3TimePicker: DefineComponent<{
  modelValue?: string
  disabled?: boolean
  size?: 'md' | 'sm' | 'xs'
  placeholder?: string
  ariaLabel?: string
}>

export const ConfirmDialog: DefineComponent<{}>
export const ToastStack: DefineComponent<{}>

export const SideSheet: DefineComponent<{
  title?: string
  width?: string
}>

export const BrandLogo: DefineComponent<{
  size?: number | string
  variant?: 'grid' | 'pad' | 'egg' | 'oa' | 'indie' | 'mini'
  label?: string
}>

export const PlatformSwitcherDialog: DefineComponent<{
  platforms: PlatformItem[]
  current?: string
  title?: string
  subtitle?: string
  footnote?: string
  currentBadge?: string
  openInNewTab?: boolean
}>

export declare const confirmState: ConfirmState
export declare function confirmDialog(options: string | ConfirmOptions): Promise<boolean>
export declare function promptDialog(options: string | PromptOptions, defaultValue?: string): Promise<string | null>
export declare function settleConfirm(accepted: boolean): void

export declare const toasts: ToastItem[]
export declare function toast(message: string, typeOrOptions?: ToastType | ToastOptions, duration?: number): number
export declare function dismissToast(id: number): void
export declare const dismiss: typeof dismissToast

export declare const backdropClose: Directive<HTMLElement, () => void>

export declare function setCachePrefix(prefix: string): void
export declare function setCacheScope(userId: string): void
export declare function getCached<T = unknown>(key: string, maxAgeMs?: number): T | null
export declare function setCached(key: string, data: unknown): void
export declare function removeCached(key: string): void
export declare function clearViewCache(): void

export declare const connected: Ref<boolean>
export declare function startRealtime(config: RealtimeConfig | null | undefined): void
export declare function stopRealtime(): void
export declare function subscribe(topic: string, fn: () => void): () => void
export declare function useLive(topics: string[], refresh: () => void, options?: LiveOptions): void

export declare function closeActivePopover(except?: () => void): void
export declare function registerActivePopover(closeFn: () => void): void
export declare function unregisterActivePopover(closeFn: () => void): void
export declare function resolvePortalTarget(triggerEl: Element | null): Element
export declare function openTopLayer(panelEl: HTMLElement | null): void
export declare function closeTopLayer(panelEl: HTMLElement | null): void
export declare function computePopoverStyle(
  triggerEl: Element | null,
  panelEl: HTMLElement | null,
  options?: PopoverPositionOptions,
): Record<string, string>

export declare const GeUI: Plugin
export default GeUI

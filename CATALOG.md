# `@goldeneggs/ui` Quick Primitive Catalog (AI & Contributor Reference)

Always map every UI block to an existing `@goldeneggs/ui` primitive before writing any `<style scoped>`.
Never copy CSS from standalone HTML prototypes; keep `<style scoped>` strictly for page layout grids and domain-unique micro-elements.

## Page Skeleton & Navigation

| Need | Primitive | Key Props / Classes |
|---|---|---|
| App shell & collapsible rail | `<AppShell>` | `navItems` (use `section: 'secondary'` for bottom divider; avoid `group` on <= 8 items), `breadcrumbs`, `@breadcrumb-click` |
| Page title + right actions | `<PageHeader>` | `title`, `subtitle`, `#actions` |
| Compact entity detail header | `.ge-detail-bar` | `.ge-detail-bar-left`, `.ge-detail-bar-meta`, `.ge-detail-bar-title`, `.ge-detail-bar-sub` |
| Rich project hero | `<DetailHero>` | `title`, `subtitle`, `badges`, `#actions` |
| Vertical page rhythm | `.ge-page-stack` | `20px` gap (`.ge-page-stack.compact` for `16px`) |
| Section tabs | `<UnderlineTabs>` | `v-model`, `:items="[{ value, label, count? }]"` |
| Segmented view / range switch | `<SegmentedTabs>` | `v-model`, `:items="[{ value, label, count? }]"`, `size="sm"` |
| Left-nav settings page | `<SettingsLayout>` | `items`, `v-model`, content uses `.ge-st-panel`, `.ge-st-head`, `.ge-st-row-item` (borderless only!) |

## Metrics, Filters & Data Display

| Need | Primitive | Rules |
|---|---|---|
| Top KPI summary (2–5 stats) | `<MetricStrip>` | **Never** hand-roll 4 separate KPI cards. Supports `clickable`, `tone`, `sub`, `compact`. |
| Filter toolbar | `<FilterBar>` | Default slot = left (`<FilterChips>` or primary filters), `#right` = `<SearchInput>` + `<Select inline size="sm">`. |
| Status / category chips | `<FilterChips>` | `v-model`, `:items="[{ value, label, count?, dot? }]"` |
| Data table | `.ge-table-wrap > table.ge-table` | **Never** hand-roll bare `<table>`. Built-in `--ge-surface-low` header, unified padding, `.num` right-align. |
| Card-hosted row list | `.ge-card > .ge-row-list > .ge-row-item` | Use `.ge-row-main`, `.ge-row-head`, `.ge-row-sub`, `.ge-row-acts`, `.ge-row-item.is-clickable`. Expandable rows wrap in `.ge-row-group` + `.ge-row-expand`. **Never** put `.ge-st-row-item` inside `.ge-card`. |
| Entity list with stage pips | `.ge-card.ge-list` | `.ge-list-head`, `.ge-list-row`, `.ge-list-main`, `.ge-list-stage`, `.ge-list-owner`, `.ge-list-state` |
| Empty state | `<EmptyState>` | `title`, `description`, `icon`, `compact`, `#action` |
| Status pill | `<StatusBadge>` | `tone="neutral|info|success|warning|error"`, `size="sm"`, `dot`, `label` |
| Alert banner | `<InlineBanner>` | `tone="info|success|warning|error"`, `title`, `description`, `compact` |

## Forms, Overlays & Actions

| Need | Primitive | Rules |
|---|---|---|
| Buttons | `<Button>` / `.ge-btn` | `variant="filled|tonal|outlined|text|danger|danger-filled"`, `size="xs|sm|lg"`, `.ge-icon-btn` |
| Dropdown select | `<Select>` | `:options`, `size="sm|md|lg"`, pass `inline` inside toolbars/`<FilterBar>`. **Never** use native `<select>`. |
| Text / multi-line / date / switch | `<Input>`, `<Textarea>`, `<DatePicker>`, `<TimePicker>`, `<Switch>`, `<Checkbox>`, `<FormField>` | **Never** use native `type="date|time|color"`. |
| Overflow action menu | `<DropdownMenu>` | `:items="[{ key, label, icon?, danger? }]"`, `align="end"` |
| Modal / Drawer / Confirm | `<Dialog>`, `<SideSheet>`, `confirmDialog()` | **Never** use `window.confirm/alert/prompt` or hand-rolled `.overlay`/`.drawer`. |

## Tokens & Automated Guard (`ge-style-check`)

- Radii: always `var(--ge-radius-sm|md|lg|xl|pill)` — **never** hardcode `6px`–`16px`.
- Card surface: always `.ge-card` (`var(--ge-surface-lowest)`) — **never** fake cards with `var(--ge-surface)`.
- Semantic colors: always `var(--ge-success|warning|error|info)` & `-soft`.
- Run `npx ge-style-check` (or `ge-style-check --dir src/admin`) in `npm test` / `prebuild` to enforce automatically.

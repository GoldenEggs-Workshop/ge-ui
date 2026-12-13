# @goldeneggs/ui

Lightweight Material Design 3 monochrome UI components, design tokens, client utilities, and self-hosted Material Symbols subset scripts for Vue 3 + Vite.

Pure ESM source package — no build step required; consuming apps compile and tree-shake directly via Vite.

## Installation

Pin a release tag in your consuming project's `package.json`:

```json
{
  "dependencies": {
    "@goldeneggs/ui": "github:GoldenEggs-Workshop/ge-ui#v0.1.0"
  }
}
```

## Exports

- **Styles**: `@goldeneggs/ui/styles/tokens.css`, `@goldeneggs/ui/styles/base.css`
- **Components**: `M3Select.vue`, `M3DatePicker.vue`, `M3TimePicker.vue`, `ConfirmDialog.vue`, `ToastStack.vue`, `SideSheet.vue`, `BrandLogo.vue`, `PlatformSwitcherDialog.vue`
- **Utilities**: `floatingPopover`, `confirm`, `toast`, `backdropClose`, `viewCache`, `realtime`
- **Icon subset scripts**: `ge-icons-build` (`scripts/build-iconfont.mjs`), `ge-icons-check` (`scripts/check-icons.mjs`), `scripts/icon-utils.mjs`

## Security Boundary

This is a public UI primitives repository. Never commit business logic, secrets, API endpoints, or internal domains here; inject all app-specific routes and labels from the consuming application via props or environment variables.

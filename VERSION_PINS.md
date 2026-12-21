# WikiForge — Version Pins

Packages held below latest due to compatibility issues.

| Package | Pinned | Latest | Reason | Revisit |
|---------|--------|--------|--------|---------|
| `eslint` | ^9 | ^10 | eslint-config-next bundles eslint-plugin-react which uses deprecated `getFilename()` API removed in ESLint 10. TypeError at runtime. | When eslint-config-next ships ESLint 10 support. |

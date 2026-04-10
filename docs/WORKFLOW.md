# Workflow Guide

This document describes the development workflow, branching strategy, and release process for WikiForge.

## Development Workflow

### 1. Setup Development Environment

See [DEVELOPMENT.md](DEVELOPMENT.md) for initial setup.

### 2. Create a Feature Branch

```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/your-bug-fix
```

Branch naming conventions:
* `feature/` — New features
* `fix/` — Bug fixes
* `refactor/` — Code refactoring
* `docs/` — Documentation changes
* `test/` — Adding tests

### 3. Make Changes

* Write code following [CONTRIBUTING.md](../CONTRIBUTING.md) standards
* Test thoroughly in the browser
* Run linter: `npm run lint`

### 4. Commit Changes

```bash
git add .
git commit -m "feat: add new feature"
```

Commit message prefixes:
* `feat:` — New feature
* `fix:` — Bug fix
* `refactor:` — Refactoring
* `docs:` — Documentation
* `test:` — Tests
* `chore:` — Maintenance tasks

### 5. Push and Create Pull Request

```bash
git push origin feature/your-feature-name
```

Then create a PR on GitHub using the provided template.

### 6. Code Review

* Address review feedback
* Keep PRs focused and small
* Ensure CI passes (when CI is added)

### 7. Merge

* Squash and merge for clean history
* Delete branch after merge

## Branching Strategy

WikiForge uses a simple branching strategy:

```
main (production)
  └── feature/* (feature branches)
  └── fix/* (bug fix branches)
```

* **main** — Stable production code
* **feature/*** — New features in development
* **fix/*** — Bug fixes in development

### Release Tags

When releasing:
```bash
git tag -a v0.2.0 -m "Release v0.2.0"
git push origin v0.2.0
```

## Versioning

WikiForge follows Semantic Versioning: `MAJOR.MINOR.PATCH`

* **MAJOR** — Breaking changes
* **MINOR** — New features (backwards compatible)
* **PATCH** — Bug fixes (backwards compatible)

Current version: **0.1.0** (development)

See [VERSION_MAP.md](../VERSION_MAP.md) for version history.

## Continuous Integration

WikiForge does not currently have CI/CD configured. Planned CI setup:

```yaml
# .github/workflows/ci.yml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm install
      - run: npm run lint
      - run: npm run build
```

## Release Process

### Pre-Release Checklist

- [ ] All tests pass
- [ ] Documentation updated
- [ ] CHANGELOG.md updated
- [ ] Version bumped in package.json
- [ ] No console errors
- [ ] Tested on all major browsers

### Release Steps

1. Update version in `package.json`:
   ```json
   {
     "version": "0.2.0"
   }
   ```

2. Update CHANGELOG.md:
   ```markdown
   ## v0.2.0 - [DATE]
   
   ### Added
   - New feature
   
   ### Fixed
   - Bug fix
   
   ### Changed
   - Breaking change
   ```

3. Commit and tag:
   ```bash
   git add .
   git commit -m "chore: release v0.2.0"
   git tag -a v0.2.0 -m "Release v0.2.0"
   git push origin main --tags
   ```

4. Create GitHub Release:
   * Go to Releases → Draft a new release
   * Tag: v0.2.0
   * Title: WikiForge v0.2.0
   * Description: Copy from CHANGELOG.md

### Post-Release

* Announce on social media
* Update documentation if needed
* Close related issues

## Code Review Process

### For Contributors

1. Keep PRs small and focused
2. Update documentation as needed
3. Add tests for new features
4. Respond to review feedback promptly
5. Ensure PR passes all checks

### For Maintainers

1. Review within 48 hours
2. Provide clear, actionable feedback
3. Test changes locally if needed
4. Approve or request changes
5. Merge once approved

## Issue Triage

### Labeling Issues

* `bug` — Confirmed bug
* `enhancement` — Feature request
* `documentation` — Docs issue
* `good first issue` — Suitable for new contributors
* `help wanted` — Community help needed

### Priority Levels

* **High** — Breaking bugs, security issues
* **Medium** — Important features, annoying bugs
* **Low** — Nice-to-haves, minor issues

## Testing Strategy

Currently, WikiForge has no automated tests. Planned testing:

* **Unit Tests** — Vitest for utilities and API routes
* **E2E Tests** — Playwright for user flows
* **Visual Regression** — Chromatic for UI testing

### Manual Testing Checklist

Before merging:
- [ ] Page Analyzer works with sample URL
- [ ] Citation Hunter returns sources
- [ ] Content Writer generates text
- [ ] Settings saves and loads
- [ ] No console errors
- [ ] Responsive design works

## Deployment Workflow

See [DEPLOYMENT.md](DEPLOYMENT.md) for full deployment guide.

### Development Deploy

Push to `main` triggers auto-deploy (when configured):
* Vercel: Automatic
* Docker: Manual trigger
* VPS: Manual pull and restart

### Production Deploy

1. Create release tag
2. Deploy to production
3. Verify deployment
4. Monitor for issues

## Communication

* **GitHub Issues** — Bug reports and feature requests
* **GitHub Discussions** — Questions and community
* **Pull Requests** — Code changes and reviews

## Documentation Updates

When making changes:
1. Update relevant documentation files
2. Update CHANGELOG.md
3. Update PRD.md if features change
4. Add to FAQ.md for common questions

## Contributing Back

We welcome contributions! See [CONTRIBUTING.md](../CONTRIBUTING.md) for guidelines.

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

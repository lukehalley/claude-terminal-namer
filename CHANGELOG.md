# Changelog

## 0.1.0 — 2026-03-01

### Added

- Auto-detection of Claude Code terminals (semver, "claude" prefix, shell path, custom regex)
- Customizable naming template with `{project}`, `{branch}`, `{n}`, `{folder}`, `{cwd}`, `{cwdFolder}`, `{original}` variables
- Git branch resolution with 30-second cache
- Status bar indicator showing active Claude terminal count
- Commands: Rename Active, Rename All, Open Settings, Reset Counter
- Multiple rename methods: VS Code command API, OSC escape sequences, or both
- Configurable debounce delay (0-5000ms)
- Auto-configuration of `terminal.integrated.tabs.title` for native OSC support

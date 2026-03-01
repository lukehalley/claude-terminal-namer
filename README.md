# Claude Terminal Namer

**Auto-names Claude Code terminal tabs with meaningful context instead of version numbers.**

When using Claude Code in VS Code, every terminal tab shows the same version number (e.g., "2.1.63"), making it impossible to tell sessions apart. This extension detects Claude Code terminals and renames them with project, branch, and session info.

## Features

- **Auto-detection** — Identifies Claude Code terminals by semver name, "claude" prefix, or shell path
- **Smart naming** — Renames to `Claude: project-name (branch) #1` with customizable templates
- **Status bar** — Shows count of active Claude terminals
- **Multiple rename methods** — VS Code command API (primary) or OSC escape sequences (fallback)
- **Zero config** — Works out of the box, fully customizable via settings

## Before & After

| Before | After |
|--------|-------|
| `2.1.63` | `Claude: my-app (main) #1` |
| `2.1.63` | `Claude: my-app (main) #2` |
| `2.1.63` | `Claude: my-app (feat/auth) #3` |

## Commands

| Command | Description |
|---------|-------------|
| `Claude Terminal Namer: Rename Active Terminal` | Rename the currently focused terminal |
| `Claude Terminal Namer: Rename All Claude Terminals` | Re-scan and rename all Claude terminals |
| `Claude Terminal Namer: Open Settings` | Jump to extension settings |
| `Claude Terminal Namer: Reset Terminal Counter` | Reset the session counter to 0 |

## Settings

| Setting | Default | Description |
|---------|---------|-------------|
| `claudeTerminalNamer.enabled` | `true` | Enable/disable auto-renaming |
| `claudeTerminalNamer.template` | `Claude: {project} ({branch}) #{n}` | Name template |
| `claudeTerminalNamer.detectionPattern` | `""` | Custom regex for terminal detection |
| `claudeTerminalNamer.autoConfigureTabTitle` | `true` | Auto-add `${sequence}` to terminal tab title |
| `claudeTerminalNamer.renameMethod` | `command` | Rename method: `command`, `osc`, or `both` |
| `claudeTerminalNamer.debounceMs` | `500` | Delay before renaming (0-5000ms) |

### Template Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `{project}` | Workspace folder name | `my-app` |
| `{branch}` | Current git branch | `main` |
| `{n}` | Session counter (monotonic) | `1` |
| `{folder}` | Workspace folder name | `my-app` |
| `{cwd}` | Full working directory path | `/home/user/dev/my-app` |
| `{cwdFolder}` | Last segment of cwd | `my-app` |
| `{original}` | Original terminal name | `2.1.63` |

## How It Works

1. Extension activates after VS Code startup
2. Listens for new terminal creation events
3. After a configurable debounce (500ms default), checks if the terminal name matches Claude Code patterns
4. If detected, assigns a sequential counter and renames using the configured template
5. Status bar updates to show active Claude terminal count
6. Counter is monotonic per session (never reuses numbers after close)

## Detection Logic

A terminal is identified as Claude Code if any of these match:

- **Semver name** — Name is exactly `X.Y.Z` (e.g., `2.1.63`)
- **Claude prefix** — Name starts with "claude" (case-insensitive)
- **Shell path** — Shell executable path contains "claude"
- **Custom pattern** — Matches user-defined regex in settings

## Requirements

- VS Code 1.85.0 or later
- Claude Code CLI (the extension only renames terminals, it doesn't require Claude Code to function)

## License

MIT

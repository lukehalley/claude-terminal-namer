const SEMVER_PATTERN = /^\d+\.\d+\.\d+$/;
const CLAUDE_PREFIX_PATTERN = /^claude\b/i;
const CLAUDE_SHELL_PATTERN = /claude/i;

export const isClaudeCodeTerminal = (
  name: string,
  shellPath: string | undefined,
  customPattern: string
): boolean => {
  // Semver-only name like "2.1.63" — current Claude Code behavior
  if (SEMVER_PATTERN.test(name.trim())) {
    return true;
  }

  // Name starts with "claude" (case-insensitive)
  if (CLAUDE_PREFIX_PATTERN.test(name.trim())) {
    return true;
  }

  // Shell path contains "claude"
  if (shellPath && CLAUDE_SHELL_PATTERN.test(shellPath)) {
    return true;
  }

  // User-defined custom regex
  if (customPattern) {
    try {
      const regex = new RegExp(customPattern);
      if (regex.test(name)) {
        return true;
      }
    } catch {
      // Invalid regex — silently ignore
    }
  }

  return false;
};

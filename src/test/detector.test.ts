import { isClaudeCodeTerminal } from '../detector';

describe('isClaudeCodeTerminal', () => {
  describe('semver detection', () => {
    it('detects simple semver like "2.1.63"', () => {
      expect(isClaudeCodeTerminal('2.1.63', undefined, '')).toBe(true);
    });

    it('detects semver with higher numbers', () => {
      expect(isClaudeCodeTerminal('10.20.300', undefined, '')).toBe(true);
    });

    it('detects semver with leading/trailing spaces', () => {
      expect(isClaudeCodeTerminal(' 2.1.63 ', undefined, '')).toBe(true);
    });

    it('rejects partial semver', () => {
      expect(isClaudeCodeTerminal('2.1', undefined, '')).toBe(false);
    });

    it('rejects semver with prefix text', () => {
      expect(isClaudeCodeTerminal('v2.1.63', undefined, '')).toBe(false);
    });

    it('rejects semver with suffix text', () => {
      expect(isClaudeCodeTerminal('2.1.63-beta', undefined, '')).toBe(false);
    });
  });

  describe('claude prefix detection', () => {
    it('detects "Claude" prefix', () => {
      expect(isClaudeCodeTerminal('Claude - my-project', undefined, '')).toBe(true);
    });

    it('detects "claude" prefix (case-insensitive)', () => {
      expect(isClaudeCodeTerminal('claude', undefined, '')).toBe(true);
    });

    it('detects "CLAUDE" prefix', () => {
      expect(isClaudeCodeTerminal('CLAUDE session', undefined, '')).toBe(true);
    });

    it('rejects "claude" in the middle of a name', () => {
      expect(isClaudeCodeTerminal('my-claude-thing', undefined, '')).toBe(false);
    });
  });

  describe('shell path detection', () => {
    it('detects shell path containing "claude"', () => {
      expect(isClaudeCodeTerminal('bash', '/usr/local/bin/claude', '')).toBe(true);
    });

    it('detects shell path with "claude" anywhere', () => {
      expect(isClaudeCodeTerminal('bash', '/home/user/.claude/bin/node', '')).toBe(true);
    });

    it('handles undefined shellPath', () => {
      expect(isClaudeCodeTerminal('bash', undefined, '')).toBe(false);
    });
  });

  describe('custom pattern detection', () => {
    it('matches custom regex pattern', () => {
      expect(isClaudeCodeTerminal('ai-assistant-1', undefined, 'ai-assistant')).toBe(true);
    });

    it('supports regex special characters', () => {
      expect(isClaudeCodeTerminal('CC:123', undefined, '^CC:\\d+')).toBe(true);
    });

    it('ignores invalid regex gracefully', () => {
      expect(isClaudeCodeTerminal('test', undefined, '[invalid')).toBe(false);
    });

    it('skips empty custom pattern', () => {
      expect(isClaudeCodeTerminal('random-name', undefined, '')).toBe(false);
    });
  });

  describe('negatives', () => {
    it('rejects regular terminal names', () => {
      expect(isClaudeCodeTerminal('bash', undefined, '')).toBe(false);
    });

    it('rejects "zsh" terminal', () => {
      expect(isClaudeCodeTerminal('zsh', undefined, '')).toBe(false);
    });

    it('rejects "node" terminal', () => {
      expect(isClaudeCodeTerminal('node', undefined, '')).toBe(false);
    });

    it('rejects "Python" terminal', () => {
      expect(isClaudeCodeTerminal('Python', undefined, '')).toBe(false);
    });

    it('rejects task terminal names', () => {
      expect(isClaudeCodeTerminal('npm: watch', undefined, '')).toBe(false);
    });
  });
});

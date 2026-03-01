import { resolveTemplate, escapeForShell } from '../namer';
import type { TemplateContext } from '../types';

const baseContext: TemplateContext = {
  project: 'my-project',
  branch: 'main',
  n: 1,
  folder: 'my-project',
  cwd: '/home/user/dev/my-project',
  cwdFolder: 'my-project',
  original: '2.1.63',
};

describe('resolveTemplate', () => {
  it('resolves default template', () => {
    const result = resolveTemplate('Claude: {project} ({branch}) #{n}', baseContext);
    expect(result).toBe('Claude: my-project (main) #1');
  });

  it('resolves all variables', () => {
    const template = '{project} | {branch} | {n} | {folder} | {cwd} | {cwdFolder} | {original}';
    const result = resolveTemplate(template, baseContext);
    expect(result).toBe('my-project | main | 1 | my-project | /home/user/dev/my-project | my-project | 2.1.63');
  });

  it('handles template with no variables', () => {
    expect(resolveTemplate('Claude Session', baseContext)).toBe('Claude Session');
  });

  it('handles repeated variables', () => {
    expect(resolveTemplate('{n}-{n}-{n}', baseContext)).toBe('1-1-1');
  });

  it('handles counter > 1', () => {
    const ctx = { ...baseContext, n: 42 };
    expect(resolveTemplate('Claude #{n}', ctx)).toBe('Claude #42');
  });

  it('handles feature branch name', () => {
    const ctx = { ...baseContext, branch: 'feat/new-thing' };
    expect(resolveTemplate('Claude: {project} ({branch}) #{n}', ctx)).toBe(
      'Claude: my-project (feat/new-thing) #1'
    );
  });

  it('handles no-branch fallback', () => {
    const ctx = { ...baseContext, branch: 'no-branch' };
    expect(resolveTemplate('Claude: {project} ({branch}) #{n}', ctx)).toBe(
      'Claude: my-project (no-branch) #1'
    );
  });

  it('handles minimal template', () => {
    expect(resolveTemplate('C#{n}', baseContext)).toBe('C#1');
  });
});

describe('escapeForShell', () => {
  it('escapes double quotes', () => {
    expect(escapeForShell('hello "world"')).toBe('hello \\"world\\"');
  });

  it('escapes single quotes', () => {
    expect(escapeForShell("it's")).toBe("it\\'s");
  });

  it('escapes backticks', () => {
    expect(escapeForShell('run `cmd`')).toBe('run \\`cmd\\`');
  });

  it('escapes dollar signs', () => {
    expect(escapeForShell('$HOME')).toBe('\\$HOME');
  });

  it('escapes backslashes', () => {
    expect(escapeForShell('path\\to')).toBe('path\\\\to');
  });

  it('leaves clean strings unchanged', () => {
    expect(escapeForShell('Claude: my-project (main) #1')).toBe('Claude: my-project (main) #1');
  });
});

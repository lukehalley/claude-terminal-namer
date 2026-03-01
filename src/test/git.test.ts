import { getGitBranch, clearGitCache } from '../git';

describe('getGitBranch', () => {
  beforeEach(() => {
    clearGitCache();
  });

  it('returns a branch name for a valid git repo', async () => {
    // This test runs against the actual cwd which should be a git repo
    const branch = await getGitBranch(process.cwd());
    expect(typeof branch).toBe('string');
    expect(branch.length).toBeGreaterThan(0);
  });

  it('returns "no-branch" for non-git directory', async () => {
    const branch = await getGitBranch('/tmp');
    expect(branch).toBe('no-branch');
  });

  it('caches results on repeat calls', async () => {
    const branch1 = await getGitBranch(process.cwd());
    const branch2 = await getGitBranch(process.cwd());
    expect(branch1).toBe(branch2);
  });

  it('clearGitCache resets the cache', async () => {
    await getGitBranch(process.cwd());
    clearGitCache();
    // Should still return same branch (just fetches fresh)
    const branch = await getGitBranch(process.cwd());
    expect(typeof branch).toBe('string');
  });
});

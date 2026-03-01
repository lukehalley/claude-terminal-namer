import { execFile } from 'child_process';

interface CacheEntry {
  branch: string;
  timestamp: number;
}

const cache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 30_000;
const EXEC_TIMEOUT_MS = 3_000;

export const getGitBranch = (cwd: string): Promise<string> => {
  const cached = cache.get(cwd);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return Promise.resolve(cached.branch);
  }

  return new Promise((resolve) => {
    execFile(
      'git',
      ['rev-parse', '--abbrev-ref', 'HEAD'],
      { cwd, timeout: EXEC_TIMEOUT_MS },
      (error, stdout) => {
        if (error) {
          resolve('no-branch');
          return;
        }
        const branch = stdout.trim() || 'no-branch';
        cache.set(cwd, { branch, timestamp: Date.now() });
        resolve(branch);
      }
    );
  });
};

export const clearGitCache = () => {
  cache.clear();
};

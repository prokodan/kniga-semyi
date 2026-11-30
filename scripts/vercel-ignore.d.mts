// Типы для scripts/vercel-ignore.mjs (скрипт Vercel Ignored Build Step — без сборки, тест — на TypeScript).
export function isNoBuildPath(file: string): boolean;
export function decide(input: { env?: string; ref?: string; files?: string[] | null; message?: string }): {
  build: boolean;
  reason: string;
};
export function changedFiles(previousSha: string | undefined): { files: string[] | null; base: string };
export function lastBuiltCommit(commits: { sha: string; files: string[] | null; message?: string }[]): string | null;

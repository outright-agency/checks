/**
 * The count over files already read, by path.
 * @param {Readonly<Record<string, string>>} sources
 * @param {{ skip: readonly string[], files: RegExp }} on
 * @returns {DbCount}
 */
export function countDbTestSources(sources: Readonly<Record<string, string>>, { skip, files }: {
    skip: readonly string[];
    files: RegExp;
}): DbCount;
/**
 * The app's count: every code file git sees under its roots, tracked or untracked and not ignored.
 * A path under a dot-folder is a copy, never read.
 * @param {import("../config.mjs").ChecksConfig} config the app's `checks.config.mjs`
 * @param {{ root?: string }} [options]
 * @returns {DbCount}
 */
export function countDbTests(config: import("../config.mjs").ChecksConfig, { root }?: {
    root?: string;
}): DbCount;
/**
 * Database tests per 1,000 lines of app; null when there are no lines of app to count against.
 * @param {DbCount} count
 * @returns {number | null}
 */
export function perThousand({ appLines, tests }: DbCount): number | null;
/**
 * The count in one line.
 * @param {DbCount} count
 */
export function formatDbCount(count: DbCount): string;
export type DbCount = {
    appFiles: number;
    appLines: number;
    dbFiles: number;
    tests: number;
    rows: number;
};

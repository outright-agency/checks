// The database test count, as an app imports it: `@outright/checks/db-count`. It ships switched
// off: an app turns it on with `checks.dbCount` in its config, and its own script prints it. It
// counts and judges nothing: what the count should be is the app's.

export { countDbTestSources, countDbTests, formatDbCount, perThousand } from "./analyzer.mjs";

/** @typedef {import("./analyzer.mjs").DbCount} DbCount */

import { mkdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { ChecksConfigError, DEFAULT_DB_TESTS_FILES } from "../config.mjs";
import { scratchRepo } from "../../test/support/scratch-repo.mjs";
import { countDbTestSources, countDbTests, formatDbCount, perThousand } from "./analyzer.mjs";

const ON = { skip: [], files: DEFAULT_DB_TESTS_FILES };
const TEST = `it("t", async () => {});\n`;

/**
 * A config that passes, its count switched on with `dbCount`, or off with none.
 * @param {object} [dbCount]
 * @returns {import("../config.mjs").ChecksConfig}
 */
const config = (dbCount) => ({
  name: "my-app",
  ...(dbCount === undefined ? {} : { checks: { dbCount } }),
  check: { steps: [/** @type {const} */ ("tests")] },
  verify: { lanes: [{ name: "suite", run: "true" }] },
});

describe("the database test count", () => {
  it("counts each test call once, a table as one, its rows beside", () => {
    const text = [
      "// it (a comment) is no test",
      `it("a", async () => {});`,
      `it.each([1, 2, 3])("b %s", async () => {});`,
      `it("checks it (twice)", async () => {});`,
      `it.runIf(has(x))("c", async () => {});`,
      `it.each<[number]>([[1], [2]])("d", async () => {});`,
      `it.todo("later");`,
    ].join("\n");
    expect(countDbTestSources({ "src/a.db.test.ts": text }, ON)).toMatchObject({ tests: 5, rows: 8, dbFiles: 1 });
  });

  it("counts non-blank lines of app, and nothing else", () => {
    const sources = {
      "src/app.ts": "a\n\n  \nb\n",
      "src/page.tsx": "c\n",
      "src/a.test.ts": TEST,
      "src/a.db.test.ts": TEST,
      "src/test/helper.ts": "export const h = 1;\n",
      "src/x.fixture.ts": "x\n",
      "src/types.d.ts": "declare const t: 1;\n",
      "src/generated/client.ts": "g\n",
      "src/gen.ts": "// @generated\ng\n",
      "prisma/migrations/1/run.ts": "m\n",
      "src/b.stories.tsx": "s\n",
      "src/vitest.config.ts": "v\n",
      "src/kit/button.tsx": "k\n",
      "src/readme.md": "r\n",
    };
    expect(countDbTestSources(sources, { ...ON, skip: ["src/kit/"] })).toMatchObject({ appFiles: 2, appLines: 3 });
  });

  it("takes a file in a test folder that holds a test as a test, not as app", () => {
    expect(countDbTestSources({ "src/test/live.ts": `it("t", () => {});\n` }, ON)).toMatchObject({ appFiles: 0, appLines: 0 });
  });

  it("knows a database test by the app's files pattern alone", () => {
    const count = countDbTestSources(
      { "src/x.integration.ts": TEST, "src/y.db.test.ts": TEST },
      { ...ON, files: /\.integration\.ts$/ }
    );
    expect(count).toMatchObject({ tests: 1, dbFiles: 1, appLines: 0 });
  });

  it("reads what git lists under the roots, untracked and dot-folders included, ignored, deleted and links not", () => {
    const root = scratchRepo("export default {};\n", {
      ".gitignore": "src/out/\n",
      "src/app.ts": "a\nb\n",
      "src/gone.ts": "gone\n",
    });
    rmSync(join(root, "src/gone.ts"));
    writeFileSync(join(root, "src/new.db.test.ts"), TEST);
    for (const [path, text] of [["src/out/x.ts", "x\n"], ["src/app/.well-known/route.ts", "w\n"]]) {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), text);
    }
    mkdirSync(join(root, "src/models"));
    writeFileSync(join(root, "src/models/a.ts"), "a\n");
    // Windows makes a link only with a privilege CI's runners may lack; a link counts nothing, so the count is the same.
    if (process.platform !== "win32") {
      symlinkSync("models", join(root, "src/linked.ts"));
      symlinkSync("app.ts", join(root, "src/again.ts"));
    }
    const count = countDbTests(config({ roots: ["src", "prisma"] }), { root });
    expect(count).toEqual({ appFiles: 3, appLines: 4, dbFiles: 1, tests: 1, rows: 1 });
  });

  it("refuses an app that has not turned the count on", () => {
    expect(() => countDbTests(config())).toThrow(ChecksConfigError);
    expect(() => countDbTests(config())).toThrow("checks.dbCount is not set: the database test count is off in this app");
  });
});

describe("the count's line", () => {
  const COUNT = { appFiles: 1, appLines: 112327, dbFiles: 405, tests: 3459, rows: 3661 };

  it("says the count in one line", () => {
    expect(formatDbCount(COUNT)).toBe("Database tests: 3,459 on 112,327 lines of app, 30.8 per 1,000 (3,661 rows of tables).");
  });

  it("says there are no lines of app rather than a rate", () => {
    const none = { appFiles: 0, appLines: 0, dbFiles: 1, tests: 3, rows: 3 };
    expect(perThousand(none)).toBeNull();
    expect(formatDbCount(none)).toBe("Database tests: 3 on no lines of app: check checks.dbCount.roots.");
  });
});

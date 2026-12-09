# Changelog

## 0.6.0

The database test count, switched off. An app that raises its pin sees nothing turned on, and its
config keeps working as it is.

- `@outright/checks/db-count`: an app's database tests per 1,000 lines of app, each test call
  parsed and counted once, a table as one and its rows beside. `countDbTests(config, { root })`,
  `countDbTestSources`, `perThousand` and `formatDbCount`.
- `checks.dbCount` turns it on, with the app's `roots`, `skip` and `files`. It holds no number of
  its own: what the count should be is the app's.

## 0.5.0

Heavy runs queue for a slot. On a machine with a slot service (its client at
`~/.system/bin/slot`), `check` waits for one slot and `verify` for every slot; anywhere else, and
under `CI`, nothing changes.

- `outright-checks check` takes one slot before its first step, and `outright-checks verify` every
  slot after its receipt check, so a tree already verified waits for nothing. Each runs itself
  again through the client, whose `slot ·` lines say where it waits; verify keeps its lock.
- `outright-checks slot [--all] -- <command…>`, for an app's suites and build: the command under
  one slot, or every slot with `--all`; at once when it names a test file.
- All of them pass straight through under `CI`, under `SLOT_TICKET` (a run already under a slot),
  and with no client.

## 0.4.0

The database groups check, switched off. An app that raises its pin sees nothing turned on, and
its config keeps working as it is.

- `@outright/checks/db-groups`, turned on with `checks.dbGroups`: a database test file that fakes
  or changes global state keeps a process of its own, a file that truncates runs alone, and no
  other file does. `analyzeDbGroups(config, { root })`, `evaluateDbGroups(analysis, { apart,
  alone })`, `formatDbGroupsFindings` and seven rules (`DB_GROUPS_RULES`).
- The app's own words reach it only through `checks.dbGroups`: what installs, what collects from a
  list and its own list, what writes to a registry, what only declares, its helpers' folders, its
  import prefixes and its setup module. Its lists come from its live test.

## 0.3.0

A project that shares a process, and a check that ships switched off. An app that raises its pin
sees nothing turned on, and its config keeps working as it is.

- A project that says `isolate: false` on a process pool (`pool: "forks"`) shares that process under
  the preset: the preset marks it, and the setup file leaves it alone. `isolate: false` with no pool
  of its own stays on the VM pool and keeps the refusal.
- `checks` in `checks.config.mjs`: the package's checks an app turns on. Each ships off, an unknown
  key is refused, and nothing the package runs by itself imports a check.
- The database tests check, `@outright/checks/db-tests`, turned on with `checks.dbTests`:
  `analyzeDbTests(config, { root, env })`, `evaluateDbTests(analysis, { debt, exceptions, limit })`,
  `formatDbTestsFindings` and seven rules (`DB_TESTS_RULES`). The limit and the lists are the app's.
- `gitBaseline(config)` gains `ratchetBase`, `countBase`, `atBase` and `changesSince`.

## 0.2.1

A project that runs one file at a time, and the package on Windows:

- The preset takes `VITEST_MAX_WORKERS` into the root's worker count, floored at two, and out of
  the environment, where Vitest applied it over every project's own setting: a project's
  `fileParallelism: false` (or `maxWorkers: 1`) on a process pool now holds wherever the variable
  is set. Every project the config's later loads build gets the same count.
- The analysis cache compares native real paths, so a Windows checkout under an 8.3 short name (or
  any root spelled in another case) is recognised as itself and cached.
- The gate folder resolves git's answer on Windows.
- `check` and `verify` run the app's commands in `sh` on PATH, or else in Git for Windows' own, so
  they run from PowerShell and cmd; with neither, one line says to install Git for Windows.
- On Windows the check's steps run without `nice` (which dropped the tests step's report, so every
  check said its tests FAILED) and at below-normal priority; verify's lanes start without a
  process group, which Windows has not, and each runs to its own end.
- A setup file given by an absolute Windows path is a rerun trigger.
- The repository checks out with LF line endings everywhere; its CI runs the verify and the
  installed proof on Windows as well as Linux.

## 0.2.0

The tests check, `@outright/checks/tests-check`:

- `analyzeTests({ root, roots, skip })`: every test file under the app's roots that git sees, with
  its environment read as Vitest reads it (`environmentOf`, `isSuiteTest`).
- `evaluateTests(analysis, baseline?)`, `formatTestsFindings` and nine rules (`TESTS_RULES`): `env-written`, `env-unrestored`,
  `process-chdir`, `real-clock-sleep`, `wait-own-timeout`, `vi-wait-in-dom`, `wait-for-absence`,
  `budget-without-reason` and `stale-debt`, each with a fixture that makes it fire. Reviewed debt
  is exact; no baseline means no debt.
- `typescript` (an optional peer) is needed for the tests check too.

## 0.1.0

The engine of two apps' checks, made one package:

- `outright-checks check`: the app's steps one after another, its tests in one Vitest process (the
  related app tests and every ratchet) at the check's memory caps.
- `outright-checks verify`: lanes, a receipt per git tree (the tree read again after the lock and
  after the run), a machine-wide lock, SIGHUP handled beside SIGINT and SIGTERM; the chain under CI.
- `checksVitestConfig`: the VM pool with workers floored at two, the CI test limit, the rerun
  triggers by absolute path, the `app` and `ratchets` projects, and a setup file that fails a run
  sharing one VM context.
- The helpers `analysis-cache`, `git-baseline`, `check-hygiene` and `runRatchets`, each taking what
  is the app's as an argument.
- The CI steps `ci-base` and `ci-setup`.
- One config file per app, `checks.config.mjs`, whose `name` derives the gate folder and the
  environment names.

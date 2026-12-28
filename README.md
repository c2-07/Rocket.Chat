# Rocket.Chat server benchmarks

These are the local benchmarks for two independent changes to Rocket.Chat 9.3.0-develop. Both use the server source in the checkout under test. The screenshots show one warmup and six timed runs for each revision on macOS arm64, with Nix, Node 26.15.1 and Hyperfine 2.0.0.

| Case | Base | Patch | Result |
| --- | --- | --- | --- |
| [GridFS](bench-gridfs.mjs) | 689be010 | 210f69fa | [Hyperfine output](gridfs.png) |
| [Notification recipients](bench-notifications.mjs) | 689be010 | c5e7bc02 | [Hyperfine output](notifications.png) |

## Reproduce

Use two checkouts with dependencies installed and workspace packages built. Set `BASE` and `PATCH` to the absolute paths of the checkout roots. Set `PROOFS` to the folder containing these scripts. Run this in a shell with Node 26 and Hyperfine 2. The test preloader resolves from the baseline Meteor directory.

```bash
CASE=gridfs  # or notifications, with PATCH set to the corresponding checkout
cd "$BASE/apps/meteor"
cmd="node --experimental-test-module-mocks --require tsx --require ./tests/setup/deferTracingSdk.cjs"
hyperfine --warmup 1 --runs 6 \
  --command-name "Before" "$cmd \"$PROOFS/bench-$CASE.mjs\" \"$BASE\"" \
  --command-name "After" "$cmd \"$PROOFS/bench-$CASE.mjs\" \"$PATCH\""
```

## What the numbers cover

- **GridFS.** Each run serves 15 full downloads of a 10 MiB random buffer labeled `image/png`. The request accepts gzip and deflate. The handler and zlib run locally with in-memory streams. The benchmark measures the cost of recompression. The unit tests cover byte ranges separately.
- **Notifications.** Each run processes 20 `@all` messages against 10,000 synthetic subscriptions. Ten allow mentions and 9,990 have disabled all three channels. The test uses the recipient filter from the server and the in-memory Mongo adapter. It stubs the database and delivery services. The optional `--truth-table` mode checks a simplified preference model and deliberately fails on the baseline.
- Both measurements include process startup. They exclude live MongoDB operations, network transfer and device delivery. Memory is the mean of peak resident memory across runs. The working tree warning in the screenshots refers to local Nix configuration outside the patches.

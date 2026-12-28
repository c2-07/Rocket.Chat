# Rocket.Chat server benchmarks

| Pull request | Before | After and Hyperfine output | Original screenshot |
| --- | --- | --- | --- |
| [#44906 · GridFS downloads](https://github.com/RocketChat/Rocket.Chat/pull/44906) | `689be010` | [`4c8ebe84`](gridfs.txt) | [GridFS at 210f69fa](gridfs.png) |
| [#44907 · Mobile push recipients](https://github.com/RocketChat/Rocket.Chat/pull/44907) | `689be010` | [`7012b82e`](notifications.txt) | [Notifications at c5e7bc02](notifications.png) |

The runner compares the two reviewed patches with the same base. The screenshots show the earlier commits listed in the last column.

## Reproduce

Start in the **root of your Rocket.Chat source checkout**, where you see `apps/meteor` and `packages`. Use a development shell with **Node 26.15.x or later in the 26.x series**, **Hyperfine 2**, Git, tar and Bash. These commands work from Bash, Zsh and Fish on macOS or Linux. You can stay on your current branch.

### 1. Prepare the source checkout

Skip this step if the workspace dependencies are already installed and built. For a new checkout of Rocket.Chat 9.3.0-develop, use Yarn 4.18.1 and the project's usual build prerequisites.

```sh
yarn install --immutable
yarn turbo run build --filter='@rocket.chat/meteor^...'
```

### 2. Download the benchmark files once

Run the following from the same source root. This shallow clone places the scripts and screenshots in a sibling folder. If you already have that folder from the other PR, skip this command.

```sh
git clone --depth 1 --single-branch --branch 10wh/benchmark-screenshots-689be010 https://github.com/c2-07/Rocket.Chat.git ../rc-bench-689be010
```

If you already cloned the scripts, refresh them with `git -C ../rc-bench-689be010 pull --ff-only`.

### 3. Run either benchmark

Stay in the Rocket.Chat source root. The commands do not require any environment variables.

**GridFS · [script](bench-gridfs.mjs)**

```sh
bash ../rc-bench-689be010/review.sh gridfs
```

**Notifications · [script](bench-notifications.mjs)**

```sh
bash ../rc-bench-689be010/review.sh notifications
```

[The runner](review.sh) prints both commit IDs before it starts. It extracts the two server source snapshots to a temporary directory, shares the checkout’s installed dependencies and uses its test loader. If either commit is missing locally, it fetches the two pinned commits into a temporary Git repository first. This initial download can take a minute. The runner stops if either pinned commit is unavailable. It leaves your branch, index and working files alone.

## Reading the results

Hyperfine runs one warmup and six measured runs per commit. Compare the before and after wall times on the same machine. Both include Node startup. Peak memory is the mean of peak resident memory across runs.

- **GridFS** serves 15 full downloads per run. A 10 MiB buffer of random bytes labeled `image/png` models incompressible data. The benchmark calls the handler with in-memory streams to isolate compression overhead. The GridFS tests separately exercise byte ranges and encoding negotiation through the HTTP compression middleware.
- **Notifications** processes 20 `@all` messages per run with 10,000 synthetic subscriptions. Ten allow mentions and 9,990 have disabled all three channels. The benchmark applies the server’s query through the in-memory Mongo adapter with `Notifications_Max_Room_Members=0`. The default limit of 100 suppresses group expansion for this fixture.

The screenshots were recorded on macOS arm64 with Node 26.15.1 and Hyperfine 2.0.0. No MongoDB server, push gateway or live client is required. The timings do not include network transfers, production database queries or device delivery. The dirty-tree warning in the screenshots came from local Nix configuration outside the patches.

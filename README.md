# QNX MissionTrace

QNX MissionTrace is a cross-platform host-side engineering tool for reviewing whether C/C++
projects contain the build and runtime evidence needed for QNX 8.0 real-time systems.

It is designed for Developer Tooling & Host Tools submissions and is intentionally
dependency-free.

## Why it matters

Real-time defects are often hidden across build files, scheduler calls, pulse channels,
watchdogs, signal handlers, and shutdown paths. MissionTrace gives developers and reviewers
a repeatable checklist instead of relying on a README claim.

## What it analyzes

- QNX 8.0 target and toolchain evidence
- `SCHED_FIFO` scheduling
- timer and `ClockCycles` primitives
- pulse/channel lifecycle
- watchdog and heartbeat patterns
- resource cleanup
- process and signal control
- text, JSON, or HTML CI reports

## Requirements

- Node.js 18 or newer
- No package installation

To analyze source written for QNX 8.0:

```bash
node src/cli.js scan examples
```

JSON output:

```bash
node src/cli.js scan examples --format json
```

HTML report:

```bash
node src/cli.js scan examples --format html --out demo-report.html
```

Strict CI mode:

```bash
node src/cli.js scan ./target-project --format json --strict
```

## Included QNX target sample

`examples/mission_control.c` demonstrates:

- QNX channel creation
- `SCHED_FIFO` scheduling through `SchedCtl`
- pulse receive handling
- `ClockCycles`
- SIGTERM/SIGINT shutdown
- channel cleanup

`examples/Makefile` includes QNX 8.0 target and cross-toolchain variables.

## Build/run for QNX 8.0

This submission has two parts:

1. The host analyzer runs on Windows, macOS, or Linux.
2. The included target sample is intended for QNX SDP 8.0 with QNX Everywhere.

On a QNX 8.0 development host:

```bash
cd examples
make
./mission_control
```

Build from QNX Momentics or an enabled QNX shell, targeting QNX 8.0/QEMU or supported
hardware. The sample Makefile can be adjusted for the target architecture.

## Tests

```bash
npm test
npm run check
```

## Hackathon positioning

Category: Developer Tooling & Host Tools

MissionTrace is a reproducible host utility that makes QNX support verifiable from source,
build files, and CI output. It does not claim to replace QNX Momentics, hardware validation,
or timing benchmarks. It makes the first engineering review faster and more consistent.

# QNX MissionTrace — Pitch

## One-sentence pitch

MissionTrace is a host-side engineering auditor that makes QNX 8.0 build and real-time
lifecycle evidence visible before a team reaches target hardware.

## 90-second demo script

“QNX systems are engineered around determinism, but teams routinely review pulse channels,
scheduler policy, timers, watchdogs, signals, and cleanup by reading source manually.
MissionTrace turns that review into a repeatable host-side check.

The repository includes a QNX 8.0 mission-control sample with `ChannelCreate`,
`SCHED_FIFO` scheduling, pulse receive, `ClockCycles`, signal handling, and channel cleanup.
MissionTrace scans source and build files, detects QNX toolchain evidence, and reports
real-time lifecycle risks with file names and recommendations.

We can export text for terminals, JSON for CI, or HTML for engineering review. Strict mode
fails projects that lack build evidence or contain unresolved risk.

The result is not a claim that the code has passed hardware timing validation. It is a
practical gate that helps QNX developers catch missing build evidence and lifecycle hazards
before they reach QEMU or target hardware.”

## Judging alignment

**Technological Implementation:** Host implementation is dependency-free and tested. The
included C sample and Makefile demonstrate meaningful QNX 8.0 APIs and build variables.

**Design:** Text, JSON, HTML, strict CI mode, and file-level recommendations create a clear
workflow.

**Potential Impact:** The tool reduces manual review cost for teams porting or developing
real-time systems.

**Innovation:** It combines QNX build evidence, real-time primitives, lifecycle cleanup, and
CI policy in one small audit command.

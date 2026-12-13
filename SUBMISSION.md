# QNX MissionTrace

## Problem

Teams porting safety-sensitive or real-time software to QNX 8.0 often review scheduler,
pulse, timer, watchdog, and shutdown patterns manually. Repositories contain build and runtime
evidence, but that evidence is difficult to compare consistently.

## Solution

MissionTrace is a dependency-free host tool that scans C/C++ source and build files for
QNX-specific APIs and real-time lifecycle patterns. It produces text, JSON, and HTML reports
and can run in strict CI mode.

## QNX use

The included target sample uses `ChannelCreate`, `SchedCtl(SCHED_FIFO, ...)`,
`MsgReceivePulse`, `SIGEV_PULSE_INIT`, `ClockCycles`, signal handling, and QNX cleanup APIs.
The Makefile contains QNX 8.0 target and toolchain variables.

## Potential impact

MissionTrace gives QNX newcomers, porting teams, and reviewers a repeatable pre-build checklist
for target evidence and real-time lifecycle risk.

## Demonstration

The repository includes a runnable example analysis and automated tests. A terminal capture
and a public YouTube demo should show:

1. The source sample.
2. QNX 8.0 build evidence in the Makefile.
3. JSON and HTML report generation.
4. Strict mode finding risk.
5. The test suite passing.

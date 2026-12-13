import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { analyzeProject } from "../src/analyzer.js";

test("detects QNX 8.0 and real-time primitives", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "qnx-missiontrace-"));
  fs.writeFileSync(path.join(root, "main.c"), `
#include <sys/neutrino.h>
#include <sched.h>
int main(void) {
  struct sched_param p;
  SchedCtl(SCHED_FIFO, 0, &p);
  MsgReceivePulse(1, 0, 1, 0);
  return 0;
}
`);
  fs.writeFileSync(path.join(root, "Makefile"), "QNX_TARGET=qnx800\n");
  const report = analyzeProject(root);
  assert.equal(report.qnxVersion, "8.0");
  assert.ok(report.findings.some((finding) => finding.id === "QNX-BUILD-001"));
  assert.ok(report.findings.some((finding) => finding.id === "RT-SCHED-001"));
  assert.ok(report.findings.some((finding) => finding.id === "RT-PULSE-001"));
  fs.rmSync(root, { recursive: true, force: true });
});

test("reports no build evidence for a non-QNX project", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "qnx-missiontrace-"));
  fs.writeFileSync(path.join(root, "main.c"), "int main(void) { return 0; }\n");
  const report = analyzeProject(root);
  assert.equal(report.status, "FAIL");
  assert.ok(report.findings.some((finding) => finding.id === "QNX-BUILD-001"));
  fs.rmSync(root, { recursive: true, force: true });
});

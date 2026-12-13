import fs from "node:fs";
import path from "node:path";

const rules = [
  {
    id: "QNX-BUILD-001",
    title: "QNX 8.0 build evidence",
    severity: "info",
    pattern: /(^|[^a-z])(?:QNX_TARGET|QNX_HOST|QNX8|qnx800|gcc_ntoaarch64le|gcc_ntox86_64)([^a-z]|$)/i,
    recommendation: "Include a QNX 8.0 toolchain, target variable, or QNX cross-build file."
  },
  {
    id: "RT-SCHED-001",
    title: "Real-time scheduler",
    severity: "warning",
    pattern: /\b(?:SCHED_FIFO|SchedCtl\s*\(|sched_setscheduler\s*\()/,
    recommendation: "Define and validate SCHED_FIFO priority policy and permitted priority bounds."
  },
  {
    id: "RT-TIMER-001",
    title: "Deadline or timer primitive",
    severity: "warning",
    pattern: /\b(?:TimerCreate|TimerSettime|timer_create|timer_settime|ClockCycles|nanospin_ns|nanosleep|MsgReceivePulse)\b/,
    recommendation: "Pair deadline/timer primitives with timeout, overflow, and recovery handling."
  },
  {
    id: "RT-PULSE-001",
    title: "Pulse or event delivery",
    severity: "info",
    pattern: /\b(?:MsgSendPulse|MsgReceivePulse|SIGEV_PULSE|ChannelCreate|ConnectAttach)\b/,
    recommendation: "Document pulse codes and lifecycle cleanup for channels and connections."
  },
  {
    id: "RT-WATCHDOG-001",
    title: "Watchdog or heartbeat",
    severity: "warning",
    pattern: /\b(?:watchdog|heartbeat|wdog|WATCHDOG|alive)\b/i,
    recommendation: "Add watchdog reset ownership and a bounded recovery path."
  },
  {
    id: "RT-CLEANUP-001",
    title: "Resource cleanup",
    severity: "warning",
    pattern: /\b(?:ChannelDestroy|ConnectDetach|DetachPulse|close\s*\(|pthread_cancel|pthread_join)\b/,
    recommendation: "Verify channel, connection, thread, and pulse cleanup on every exit path."
  },
  {
    id: "RT-SIG-001",
    title: "Signal or process control",
    severity: "info",
    pattern: /\b(?:SIGTERM|SIGINT|raise\s*\(|kill\s*\(|pthread_cancel)\b/,
    recommendation: "Define deterministic shutdown and process termination behavior."
  }
];

export function collectFiles(root) {
  const absoluteRoot = path.resolve(root);
  const files = [];
  const visit = (entry) => {
    const stat = fs.statSync(entry);
    if (stat.isDirectory()) {
      for (const name of fs.readdirSync(entry).sort()) {
        if (!name.startsWith(".") && name !== "node_modules" && name !== "build") visit(path.join(entry, name));
      }
    } else if (
      /(?:^|[\\/])(?:Makefile|GNUmakefile|makefile)$/.test(entry) ||
      /\.(?:c|h|cpp|hpp|mk|make|txt|json|yml|yaml|md)$/i.test(entry)
    ) {
      files.push(entry);
    }
  };
  visit(absoluteRoot);
  return files;
}

export function analyzeProject(root) {
  const absoluteRoot = path.resolve(root);
  const files = collectFiles(absoluteRoot);
  const findings = [];
  let score = 100;
  let buildEvidenceFound = false;

  for (const file of files) {
    const source = fs.readFileSync(file, "utf8");
    const relative = path.relative(absoluteRoot, file).replace(/\\/g, "/");
    for (const rule of rules) {
      if (!rule.pattern.test(source)) continue;
      if (rule.id === "QNX-BUILD-001") buildEvidenceFound = true;
      findings.push({
        id: rule.id,
        title: rule.title,
        severity: rule.severity,
        file: relative,
        recommendation: rule.recommendation
      });
      if (rule.severity === "error") score -= 20;
      if (rule.severity === "warning") score -= 5;
    }
  }

  if (!buildEvidenceFound) {
    score -= 20;
    findings.unshift({
      id: "QNX-BUILD-001",
      title: "Missing QNX 8.0 build evidence",
      severity: "error",
      file: "(project root)",
      recommendation: "Include a QNX 8.0 toolchain, target variable, or QNX cross-build file."
    });
  }

  const errorCount = findings.filter((item) => item.severity === "error").length;
  const warningCount = findings.filter((item) => item.severity === "warning").length;
  score = Math.max(0, score);

  return {
    tool: "QNX MissionTrace",
    root: absoluteRoot,
    qnxVersion: "8.0",
    filesAnalyzed: files.length,
    score,
    status: errorCount ? "FAIL" : warningCount ? "REVIEW" : "PASS",
    findings
  };
}

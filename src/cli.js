#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { analyzeProject } from "./analyzer.js";

function usage() {
  return [
    "QNX MissionTrace",
    "",
    "Usage:",
    "  qnx-missiontrace scan <path> [--format json|text|html] [--out <file>] [--strict]",
    "",
    "Options:",
    "  --format json|text|html  Output format (default: text)",
    "  --out <file>             Write report to a file",
    "  --strict                 Exit 1 for warnings or errors",
    "  --help                   Show this message"
  ].join("\n");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

function renderText(report) {
  const lines = [
    `QNX MissionTrace / QNX 8.0 readiness`,
    `Status: ${report.status}`,
    `Score: ${report.score}/100`,
    `Files analyzed: ${report.filesAnalyzed}`,
    ""
  ];
  for (const finding of report.findings) {
    lines.push(`[${finding.severity.toUpperCase()}] ${finding.id} ${finding.title}`);
    lines.push(`  ${finding.file}`);
    lines.push(`  ${finding.recommendation}`);
  }
  return lines.join("\n");
}

function renderHtml(report) {
  const rows = report.findings.map((finding) => `
    <tr>
      <td><span class="severity ${escapeHtml(finding.severity)}">${escapeHtml(finding.severity)}</span></td>
      <td><strong>${escapeHtml(finding.id)}</strong><br>${escapeHtml(finding.title)}</td>
      <td><code>${escapeHtml(finding.file)}</code><br>${escapeHtml(finding.recommendation)}</td>
    </tr>`).join("");
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>QNX MissionTrace</title>
<style>body{margin:0;background:#090d13;color:#edf1ef;font:14px/1.55 system-ui,sans-serif}.wrap{max-width:900px;margin:auto;padding:32px}h1{font-size:42px}.score{font:700 64px system-ui;color:#c8efad}.status{color:#9aa5aa}table{width:100%;border-collapse:collapse}td{padding:14px;border-top:1px solid #26313d;vertical-align:top}code{color:#c8efad}.severity{padding:4px 7px;border:1px solid #26313d;text-transform:uppercase;font-size:10px}.error{color:#ff9b8f}.warning{color:#ffd38a}.info{color:#9fd2e2}@media(max-width:700px){.wrap{padding:20px}td{display:block}}</style>
</head><body><main class="wrap"><h1>QNX MissionTrace</h1><div class="score">${report.score}<small>/100</small></div><p class="status">${report.status} · QNX ${report.qnxVersion} · ${report.filesAnalyzed} files analyzed</p><table>${rows || '<tr><td>No findings</td></tr>'}</table></main></body></html>`;
}

const args = process.argv.slice(2);
if (!args.length || args.includes("--help") || args[0] !== "scan") {
  process.stdout.write(`${usage()}\n`);
  process.exit(args.includes("--help") ? 0 : 1);
}

const root = args[1];
if (!root) {
  process.stderr.write("Missing project path.\n");
  process.exit(1);
}

const formatIndex = args.indexOf("--format");
const format = formatIndex >= 0 ? args[formatIndex + 1] : "text";
const outIndex = args.indexOf("--out");
const outFile = outIndex >= 0 ? args[outIndex + 1] : null;
const strict = args.includes("--strict");

if (!fs.existsSync(root)) {
  process.stderr.write(`Path not found: ${root}\n`);
  process.exit(1);
}
if (!["json", "text", "html"].includes(format)) {
  process.stderr.write("Format must be json, text, or html.\n");
  process.exit(1);
}

const report = analyzeProject(root);
const output = format === "json"
  ? JSON.stringify(report, null, 2)
  : format === "html"
    ? renderHtml(report)
    : renderText(report);

if (outFile) {
  fs.mkdirSync(path.dirname(path.resolve(outFile)), { recursive: true });
  fs.writeFileSync(outFile, output);
  process.stdout.write(`Report written to ${outFile}\n`);
} else {
  process.stdout.write(`${output}\n`);
}

if (strict && report.status !== "PASS") process.exit(1);

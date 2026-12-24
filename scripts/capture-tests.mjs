// Runs the test suites and saves what they print as evidence/tests.png and evidence/tests.txt.
// Nothing is saved as passing unless every command exits with 0.
import { chromium } from "@playwright/test";
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const commands = ["npm test", "npm run test:e2e", "npm run test:api"];
let output = "";

for (const command of commands) {
  const run = spawnSync(`${command} 2>&1`, { shell: true, encoding: "utf8", env: { ...process.env, FORCE_COLOR: "1" } });
  if (run.status !== 0) {
    console.error(run.stdout);
    process.exit(1);
  }
  output += `$ ${command}\n${run.stdout.trim()}\n\n`;
}
output += new Date().toString();

const ansi = /\u001b\[([\d;]*)[A-Za-z]/g;
writeFileSync("evidence/tests.txt", output.replace(ansi, "") + "\n");

const colors = { 31: "#ff8a80", 32: "#7ee2a8", 33: "#ffd35c", 34: "#8ab4ff", 35: "#e0b0ff", 36: "#7fdbe6", 90: "#93a4b3" };
const escape = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;");
let style = {};
let html = "";
let last = 0;
const flush = (text) => {
  if (!text) return;
  const color = style.inverse ? "#14212e" : (style.color ?? "#e6edf3");
  const background = style.inverse ? (style.color ?? "#e6edf3") : "transparent";
  html += `<span style="color:${color};background:${background};font-weight:${style.bold ? 700 : 400};opacity:${style.dim ? 0.7 : 1}">${escape(text)}</span>`;
};
for (const match of output.matchAll(ansi)) {
  flush(output.slice(last, match.index));
  last = match.index + match[0].length;
  for (const code of match[1].split(";").map(Number)) {
    if (code === 0) style = {};
    else if (code === 1) style.bold = true;
    else if (code === 2) style.dim = true;
    else if (code === 22) style.bold = style.dim = false;
    else if (code === 7) style.inverse = true;
    else if (code === 27) style.inverse = false;
    else if (code === 39) delete style.color;
    else if (colors[code]) style.color = colors[code];
  }
}
flush(output.slice(last));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1180, height: 400 }, deviceScaleFactor: 2 });
await page.setContent(`<body style="margin:0;background:#14212e"><pre style="margin:0;padding:24px;font:14px/1.5 Menlo,monospace;white-space:pre-wrap">${html}</pre>`);
await page.screenshot({ path: "evidence/tests.png", fullPage: true });
await browser.close();
console.log("Saved evidence/tests.png and evidence/tests.txt");

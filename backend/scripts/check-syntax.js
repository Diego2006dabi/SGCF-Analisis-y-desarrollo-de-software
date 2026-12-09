"use strict";

const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const roots = [
  path.resolve(__dirname, "../src"),
  path.resolve(__dirname)
];

function collect(directory) {
  const files = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...collect(full));
    if (entry.isFile() && entry.name.endsWith(".js")) files.push(full);
  }
  return files;
}

let failed = false;
for (const file of roots.flatMap(collect)) {
  if (file.endsWith("check-syntax.js")) continue;
  const result = spawnSync(process.execPath, ["--check", file], { stdio: "inherit" });
  if (result.status !== 0) failed = true;
}

if (failed) process.exit(1);
console.log("Sintaxis backend OK.");

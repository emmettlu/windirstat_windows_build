import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const res = "source/windirstat/res";
const records = [];
const keys = new Set();
for (const file of readdirSync(join(res, "langs")).sort()) {
  const match = /^lang_([a-z]{2}(?:-[A-Z]{2})?)\.txt$/.exec(file);
  if (!match) continue;
  const content = readFileSync(join(res, "langs", file), "utf8").replace(/^\uFEFF/, "");
  for (const line of new Set(content.split(/\r?\n/).sort())) {
    if (!line || line.startsWith("MSI_")) continue;
    records.push(match[1] + ":" + line);
    keys.add(line.split("=", 1)[0]);
  }
}

const declarations = [...keys].sort().map(key => `constexpr std::wstring_view ${key} = L"${key}";`);
writeFileSync(join(res, "LangStrings.h"), ["#pragma once", ...declarations, ""].join("\r\n"));
writeFileSync(join(res, "lang_combined.txt"), records.join("\r\n") + "\r\n");
for (const name of ["lang_combined", "license"]) {
  execFileSync("makecab", ["/D", "CompressionType=LZX", "/D", "CompressionMemory=21",
    join(res, name + ".txt"), join(res, name + ".bin")], { stdio: "inherit" });
}

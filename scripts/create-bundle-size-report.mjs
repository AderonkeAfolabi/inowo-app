import { readFileSync } from "node:fs";

const [buildLogPath] = process.argv.slice(2);
if (!buildLogPath) {
  throw new Error("Usage: node scripts/create-bundle-size-report.mjs <build-log>");
}

const lines = readFileSync(buildLogPath, "utf8").split(/\r?\n/);
const tables = [];
for (let index = 0; index < lines.length; index += 1) {
  if (!/^Route \((app|pages)\)/.test(lines[index].trimStart())) continue;

  const end = lines.findIndex(
    (line, lineIndex) => lineIndex > index && line.includes("First Load JS shared by all"),
  );
  if (end === -1) {
    throw new Error(`Could not find the end of the Next.js route table in ${buildLogPath}`);
  }
  tables.push(lines.slice(index, end + 1).join("\n"));
  index = end;
}

if (tables.length === 0) {
  throw new Error(`Could not find a Next.js route-size table in ${buildLogPath}`);
}

process.stdout.write(
  [
    "<!-- bundle-size-report -->",
    "## Page bundle sizes",
    ...tables.flatMap((table) => ["", "~~~text", table, "~~~"]),
    "",
  ].join("\n"),
);

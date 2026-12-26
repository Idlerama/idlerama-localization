import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { duplicateKeys } from "./check";

export function sortJson(raw: string): string | null {
  if (!duplicateKeys(raw).next().done) return null;
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!json || typeof json !== "object" || Array.isArray(json)) return null;

  const sorted: Record<string, unknown> = {};
  for (const key of Object.keys(json).sort()) {
    sorted[key] = (json as Record<string, unknown>)[key];
  }
  return `${JSON.stringify(sorted, null, 2)}\n`;
}

if (import.meta.main) {
  const dir = join(import.meta.dir, "../locales");
  let changed = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || !entry.isDirectory()) continue;
    const langDir = join(dir, entry.name);
    for (const file of readdirSync(langDir, { withFileTypes: true })) {
      if (file.name.startsWith(".") || !file.isFile() || !file.name.endsWith(".json")) continue;
      const fullPath = join(langDir, file.name);
      const raw = readFileSync(fullPath, "utf8");
      const next = sortJson(raw);
      if (next !== null && next !== raw) {
        writeFileSync(fullPath, next, "utf8");
        changed++;
        console.log(`정렬됨: ${entry.name}/${file.name}`);
      }
    }
  }
  if (!changed) console.log("변경된 파일이 없습니다.");
}

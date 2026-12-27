import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { duplicateKeys } from "./check";

function sortCatalog(raw: string): { text: string } | { reason: string } {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return { reason: "JSON 문법 오류" };
  }
  if (!json || typeof json !== "object" || Array.isArray(json)) return { reason: "키와 문구를 담은 객체가 필요합니다" };
  const duplicate = duplicateKeys(raw).next();
  if (!duplicate.done) return { reason: `중복 키 ${duplicate.value}` };

  const catalog = json as Record<string, unknown>;
  // 일반 대입과 달리 __proto__도 자체 키로 보존한다.
  const sorted = Object.fromEntries(Object.keys(catalog).sort().map((key) => [key, catalog[key]]));
  return { text: `${JSON.stringify(sorted, null, 2)}\n` };
}

export function sortJson(raw: string): string | null {
  const result = sortCatalog(raw);
  return "text" in result ? result.text : null;
}

if (import.meta.main) {
  const dir = join(import.meta.dir, "../locales");
  let changed = 0;
  let skipped = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || !entry.isDirectory()) continue;
    const langDir = join(dir, entry.name);
    for (const file of readdirSync(langDir, { withFileTypes: true })) {
      if (file.name.startsWith(".") || !file.isFile() || !file.name.endsWith(".json")) continue;
      const fullPath = join(langDir, file.name);
      const raw = readFileSync(fullPath, "utf8");
      const result = sortCatalog(raw);
      if ("reason" in result) {
        skipped++;
        console.error(`건너뜀: ${entry.name}/${file.name}: ${result.reason}`);
      } else if (result.text !== raw) {
        writeFileSync(fullPath, result.text, "utf8");
        changed++;
        console.log(`정렬됨: ${entry.name}/${file.name}`);
      }
    }
  }
  if (skipped) process.exitCode = 1;
  else if (!changed) console.log("변경된 파일이 없습니다.");
}

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const files = ["common.json", "app.json", "editor.json"];
const language = /^[a-z]{2,3}(?:-[A-Z][a-z]{3})?(?:-[A-Z]{2}|-\d{3})?$/;
const plural = /_(zero|one|two|few|many|other)$/;
const slots = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");

export function check(catalogs: Map<string, string>) {
  const errors: string[] = [];
  const warnings: string[] = [];
  const source = new Map<string, { file: string; text: string }>();

  function read(path: string, raw: string) {
    const entries = new Map<string, string>();
    let json: unknown;
    try {
      json = JSON.parse(raw);
    } catch {
      errors.push(`${path}: JSON 문법 오류`);
      return entries;
    }
    if (!json || typeof json !== "object" || Array.isArray(json)) {
      errors.push(`${path}: 키와 문구를 담은 객체가 필요합니다`);
      return entries;
    }
    // JSON.parse가 덮어쓴 중복 키도 원문에서 찾는다.
    const seen = new Set<string>();
    for (const [, token, colon] of raw.matchAll(/("(?:[^"\\]|\\.)*")\s*(:)?/g)) {
      if (!colon) continue;
      const key = JSON.parse(token);
      if (seen.has(key)) errors.push(`${path}: 중복 키 ${key}`);
      seen.add(key);
    }
    let previous = "";
    for (const [key, text] of Object.entries(json)) {
      if (previous > key) errors.push(`${path}: ${key}는 ${previous}보다 앞에 둡니다`);
      previous = key;
      if (typeof text !== "string" || !text.trim() || text.includes("\0")) {
        errors.push(`${path}: ${key}에 유효한 문구가 필요합니다`);
      } else if (/[{}]/.test(text.replace(/\{\w+\}/g, ""))) {
        errors.push(`${path}: ${key}의 {자리} 형식이 잘못되었습니다`);
      } else entries.set(key, text);
    }
    if (!Object.keys(json).length) errors.push(`${path}: 파일에 문구가 없습니다`);
    return entries;
  }

  for (const file of files) {
    const path = `ko/${file}`;
    const raw = catalogs.get(path);
    if (raw === undefined) {
      errors.push(`${path}: 원문 파일이 없습니다`);
      continue;
    }
    for (const [key, text] of read(path, raw)) {
      if (!/^\w+(?:\.\w+)+$/.test(key) || plural.test(key)) errors.push(`${path}: 잘못된 키 ${key}`);
      if (source.has(key)) errors.push(`${path}: ${key}는 이미 ${source.get(key)?.file}에 있습니다`);
      source.set(key, { file, text });
    }
  }

  const translated = new Map<string, Set<string>>();
  for (const [path, raw] of catalogs) {
    const [code, file, extra] = path.split("/");
    if (extra !== undefined || !language.test(code) || !files.includes(file)) {
      errors.push(`${path}: 언어 코드 또는 파일 이름이 잘못되었습니다`);
      continue;
    }
    if (code === "ko") continue;
    const keys = translated.get(code) ?? new Set<string>();
    translated.set(code, keys);
    const entries = read(path, raw);
    for (const [key, text] of entries) {
      const base = key.replace(plural, "");
      const original = source.get(base);
      if (!original) errors.push(`${path}: 원문에 없는 키 ${key}`);
      else if (original.file !== file) errors.push(`${path}: ${key}는 ${original.file}에 둡니다`);
      else if (slots(text) !== slots(original.text)) errors.push(`${path}: ${key}의 {자리}가 원문과 다릅니다`);
      else if (key !== base && (base.startsWith("error.") || !original.text.includes("{count}"))) errors.push(`${path}: ${key}는 복수형을 쓸 수 없습니다`);
      else if (key !== base && !entries.has(`${base}_other`)) errors.push(`${path}: ${base}_other가 필요합니다`);
      else keys.add(base);
    }
  }
  for (const [code, keys] of translated) {
    if (keys.size < source.size) warnings.push(`${code}: 미번역 키 ${source.size - keys.size}개`);
  }
  return { errors, warnings, count: source.size };
}

if (import.meta.main) {
  const dir = join(import.meta.dir, "../locales");
  const catalogs = new Map<string, string>();
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    if (!entry.isDirectory()) throw new Error(`locales/${entry.name}: 언어별 폴더에 넣어 주세요`);
    const children = readdirSync(join(dir, entry.name), { withFileTypes: true }).filter((f) => !f.name.startsWith("."));
    if (!children.length) throw new Error(`locales/${entry.name}: 번역 파일이 없습니다`);
    for (const file of children) {
      const path = `${entry.name}/${file.name}`;
      if (!file.isFile()) throw new Error(`locales/${path}: JSON 파일만 넣어 주세요`);
      catalogs.set(path, readFileSync(join(dir, path), "utf8"));
    }
  }
  const { errors, warnings, count } = check(catalogs);
  warnings.forEach((w) => console.warn(`경고: ${w}`));
  errors.forEach((e) => console.error(`오류: ${e}`));
  if (errors.length) process.exit(1);
  console.log(`통과: 한국어 원문 키 ${count}개`);
}

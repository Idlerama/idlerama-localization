import { expect, test } from "bun:test";
import { check } from "./check";
import { sortJson } from "./sort";

function fixture(file: string, contents: string) {
  const catalogs = new Map([
    ["ko/common.json", '{"common.close":"닫기","common.directionCount":"{count}방향","error.packCheck.lights":"{count}개"}'],
    ["ko/app.json", '{"tray.quit":"종료"}'],
    ["ko/editor.json", '{"editor.save":"저장"}'],
  ]);
  catalogs.set(file, contents);
  return check(catalogs);
}

test("부분 번역과 복수형은 원문 키 단위로 센다", () => {
  const result = fixture("en/common.json", '{"common.directionCount_one":"{count} way","common.directionCount_other":"{count} ways"}');
  expect(result.errors).toEqual([]);
  expect(result.warnings).toEqual(["en: 미번역 키 4개"]);
});

test("지역 및 문자 코드가 있는 번역을 읽는다", () => {
  for (const code of ["zh-CN", "zh-Hant-TW", "es-419", "ja"]) {
    expect(fixture(`${code}/app.json`, '{"tray.quit":"Quit"}').errors).toEqual([]);
  }
});

test.each([
  ["en/app.json", '{"tray.quit":"Exit","tray.quit":"Quit"}', "중복 키"],
  ["ko/app.json", '{"common.close":"닫기"}', "이미"],
  ["en/editor.json", '{"tray.quit":"Quit"}', "app.json"],
  ["en/app.json", '{"unknown.key":"Quit"}', "원문에 없는"],
  ["en/app.json", '{"tray.quit":" "}', "유효한 문구"],
  ["en/app.json", '{"tray.quit":false}', "유효한 문구"],
  ["en/app.json", "{", "문법"],
  ["en/app.json", "[]", "객체"],
  ["en/common.json", '{"common.directionCount":"{count} {count}"}', "원문과 다릅니다"],
  ["en/common.json", '{"common.directionCount":"{{count}}"}', "형식"],
  ["en/common.json", '{"common.directionCount_one":"{count} way"}', "_other"],
  ["en/common.json", '{"common.close_other":"Close"}', "복수형"],
  ["zh_cn/app.json", "{}", "언어 코드"],
  ["en/common.json", '{"error.packCheck.lights_other":"{count} lights"}', "복수형"],
  ["en/common.json", "{}", "문구가 없습니다"],
  ["en/common.json/extra.json", "{}", "파일 이름"],
  ["en/wrong.json", "{}", "파일 이름"],
])("%s 번역 오류 검사 %s", (path, contents, expected) => {
  expect(fixture(path, contents).errors.join("\n")).toContain(expected);
});

test("키를 알파벳순으로 정렬하고 중복 키가 있으면 건너뛴다", () => {
  expect(sortJson('{"b":"2","a":"1"}')).toBe('{\n  "a": "1",\n  "b": "2"\n}\n');
  expect(sortJson('{"a":"1","a":"2"}')).toBeNull();
});

test("정렬해도 __proto__ 키를 보존해 검사에서 거부한다", () => {
  const sorted = sortJson('{"tray.quit":"종료","__proto__":"x"}');
  expect(sorted).toBe('{\n  "__proto__": "x",\n  "tray.quit": "종료"\n}\n');
  expect(fixture("ko/app.json", sorted ?? "").errors).toEqual(["ko/app.json: 잘못된 키 __proto__"]);
});

test.each(["{", '{"\\q":"1"}', "[]", "null"])("정렬할 수 없는 JSON은 null을 반환한다: %s", (raw) => {
  expect(sortJson(raw)).toBeNull();
});

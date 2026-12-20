# Idlerama 번역

Idlerama 앱과 팩 에디터의 번역 원문을 관리합니다. 한국어(`ko`)가 모든 키의 기준입니다. 앱 저장소에서는 이 저장소를 `packages/localization` 서브모듈로 사용합니다.

## 번역 파일 찾기

언어마다 `locales/<언어 코드>/` 폴더를 하나씩 둡니다. 한국어 원문에서 문구를 찾은 뒤 같은 파일 이름과 키로 번역하세요.

| 한국어 원문 | 쓰는 곳 |
| --- | --- |
| [common.json](locales/ko/common.json) | 앱과 에디터 모두 |
| [app.json](locales/ko/app.json) | 앱 전용 |
| [editor.json](locales/ko/editor.json) | 에디터 전용 |

예를 들어 `editor.menu.zoomIn`은 앱에서도 쓰는 키라서 `common.json`에 있습니다. 키 이름만 보고 파일을 옮기지 마세요.

## 내 컴퓨터에서 번역 바꾸기

프로그램을 빌드하지 않고도 일부 문구만 바꿀 수 있습니다. 운영체제에 맞는 폴더를 만드세요.

| 운영체제 | 사용자 번역 폴더 |
| --- | --- |
| Windows | `%APPDATA%\com.markab-j.idlerama\locales` |
| macOS | `~/Library/Application Support/com.markab-j.idlerama/locales` |
| Linux | `$XDG_DATA_HOME/com.markab-j.idlerama/locales` (기본값은 `~/.local/share/com.markab-j.idlerama/locales`) |

한국어 트레이 메뉴의 종료 문구를 바꾸려면 이 폴더 아래에 `ko/app.json`을 UTF-8로 저장하세요.

```json
{
  "tray.quit": "앱 끝내기"
}
```

새 언어를 추가할 때는 `en`(영어), `ja`(일본어), `zh-CN`(중국어 간체)처럼 언어 코드로 폴더를 만드세요. 예를 들어 `en/common.json`에 다음 내용을 넣으면 두 프로그램에서 사용할 수 있습니다.

```json
{
  "common.close": "Close",
  "common.directionCount_one": "{count} direction",
  "common.directionCount_other": "{count} directions"
}
```

사용자 파일 하나는 1 MiB 이하여야 합니다. JSON 문법이 잘못되면 해당 파일을 건너뜁니다. 알 수 없는 키, 빈 값, 자리표시자가 다른 항목은 무시합니다.

앱의 일반 설정에서 언어를 선택하면 열려 있는 앱과 에디터에 바로 적용됩니다. 작업 중인 프로젝트를 닫을 필요가 없습니다. 번역 파일을 새로 넣거나 수정한 경우에는 앱과 에디터를 다시 시작해 파일을 불러오세요.

선택한 언어의 사용자 번역이 가장 먼저 적용됩니다. 빠진 문구는 같은 언어의 내장 번역, 내장 영어, 한국어 원문 순으로 찾습니다. 한국어를 선택하면 사용자 번역 다음에 한국어 원문을 씁니다.

기존 `locales/app.json`과 `locales/editor.json`은 한국어에서만 계속 읽습니다. 같은 키가 `locales/ko/`에도 있으면 새 파일이 우선합니다.

## 번역 기여하기

[참여 방법](CONTRIBUTING.md)에서 키 이름, 자리표시자, 복수형 규칙을 확인하세요. 이 저장소의 루트에서 다음 명령으로 번역 파일과 검사기를 각각 확인합니다.

```sh
bun scripts/check.ts
bun test ./scripts/check.bun.ts
```

잘못된 파일, 중복 키, 다른 파일에 들어간 키, 빈 값, 자리표시자 불일치는 오류입니다. 부분 번역도 사용할 수 있어 빠진 번역은 경고만 표시합니다. 앱 저장소의 `bun tools/check-rules.ts`는 코드에서 참조하는 키가 해당 제품에 포함되는지도 검사합니다.

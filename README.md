# Idlerama 번역

Idlerama 앱과 팩 에디터의 번역을 관리하는 저장소입니다.  
한국어(`ko`)가 원문 기준이며, 오타 수정이나 부분 번역도 환영합니다.

## 파일 구조

번역 파일은 `locales/<언어 코드>/` 아래에 세 파일로 나뉩니다.

- [`common.json`](locales/ko/common.json) — 앱과 에디터 공통
- [`app.json`](locales/ko/app.json) — 앱 전용
- [`editor.json`](locales/ko/editor.json) — 에디터 전용

## 번역 기여하기

1. 이 저장소를 포크하고, 번역할 언어 폴더(`locales/<언어 코드>/`)의 JSON 파일을 수정하거나 새로 만듭니다. (예: `en`, `ja`, `zh-CN`)
2. 한국어 원문(`locales/ko/`)과 같은 파일 이름과 키를 사용합니다. 모든 키를 채우지 않고 부분 번역만 올려도 됩니다.
3. `{name}`, `{count}` 같은 자리표시자는 그대로 유지합니다. 복수형이 필요하면 `_one`, `_other` 같은 i18next 접미사를 붙입니다.
4. 검사를 통과한 뒤 Pull Request를 올려 주세요.

```sh
bun scripts/check.ts
```

자리표시자, 복수형, 단축키 표기 등 자세한 내용은 [CONTRIBUTING.md](CONTRIBUTING.md)를 참고해 주세요.

## 앱에서 바로 확인하기

빌드 없이 작성한 번역을 앱에 적용해 볼 수 있습니다. 아래 경로에 `<언어 코드>/<파일명>.json` 형태로 넣고 앱을 다시 시작하면 설정에서 선택할 수 있습니다.

```
%APPDATA%\com.markab-j.idlerama\locales
```

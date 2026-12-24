# Radix

한자를 한 글자씩 크게 보며 유래, 구성, 획순, 일본어 읽기를 매일 익히는 앱입니다.
이름은 라틴어 radix(뿌리)에서 왔습니다. 부수를 뜻하는 영어 radical과 뿌리가 같습니다.

- 열기: https://cocik123.github.io/daily-hanja/ (폰에서 열고 "홈 화면에 추가")
- 하루 할당량이 없습니다. 하던 데서 이어지고, 다시 볼 것은 새것 사이에 섞여 나옵니다.
- 공부 기록은 폰 안에만 저장됩니다. "전체" 탭에서 백업할 수 있습니다.

## 파일
- `index.html` 화면과 동작, `data.js` 한자 자료, `words.js` 단어 속 글자와 소리 짝짓기, `strokes.js` 획순, `anki.js` Anki 덱 만들기, `sw.js` 오프라인 저장

## 자료와 사용권
- 획순(`strokes.js`): [KanjiVG](https://kanjivg.tagaini.net) © Ulrich Apel, CC BY-SA 3.0. SVG에서 획 경로만 뽑아 썼고, 같은 사용권을 따릅니다. 앱 아이콘과 내보낸 Anki 카드의 획순도 여기서 나왔습니다.
- 글꼴(`fonts/`): Noto Serif KR, Noto Serif JP의 일부 글자, SIL Open Font License 1.1
- `vendor/`: sql.js (MIT), JSZip (MIT 또는 GPLv3)

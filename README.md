# Naro 스도쿠

브라우저에서 바로 하는 스도쿠. `index.html` 한 파일, 설치 필요 없음.

## 기능
- 난이도 4단계: 쉬움 / 보통 / 어려움 / 전문가 (매판 새로 생성, 해답은 하나)
- 메모, 되돌리기, 지우기, 힌트(판마다 횟수 제한), 일시정지
- 틀린 숫자와 충돌 자동 표시, 타이머, 난이도별 최고 기록
- 행·열·박스에 한 칸만 남고 나머지가 모두 맞으면 자동으로 채움 (연쇄 가능, 되돌리기 한 번에 함께 취소)
- 진행 상황은 브라우저에 자동 저장
- 키보드: 방향키 이동, 1–9 입력, Delete 지우기, N 메모, H 힌트, ⌘Z 되돌리기, Esc 선택 해제

## 디자인
- 색상표: `design/colors.md`(표), `design/colors.html`(색 견본)
- 색을 바꿀 때: `tools/colors_gen.js` 의 데이터를 고침 → `node tools/colors_gen.js` 실행 → 색상표 두 개와 `index.html` 의 CSS 변수가 함께 갱신됨
- 아이콘: Google Material Symbols (Outlined, weight 400, Apache 2.0)

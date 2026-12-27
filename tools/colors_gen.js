// 색상표 생성 스크립트: 이 데이터 하나에서 design/colors.md, design/colors.html 을 만들고
// index.html 의 /* colors:start */ ~ /* colors:end */ 사이 CSS 변수도 갱신한다.
// 사용: node tools/colors_gen.js
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');

// mix: [기준 hex, 비율] → 흰색과 섞은 실색으로 고정 (투명색 쓰지 않음)
const mixWhite = (hex, p) => '#' + [1, 3, 5].map(i => {
  const c = parseInt(hex.slice(i, i + 2), 16);
  return Math.round(255 - (255 - c) * p).toString(16).padStart(2, '0');
}).join('').toUpperCase();

const groups = [
  { g: 'T', name: '글자', items: [
    { id: 'T1', hex: '#2C2C2B', use: '본문, 제목' },
    { id: 'T2', hex: '#A19E99', use: '보조 작은 글자, 시간·실수 라벨, 남은 개수' },
    { id: 'T3', hex: '#C4C3BE', use: '다 쓴 숫자 키' },
    { id: 'T6', hex: '#FFFFFF', use: '진한 버튼 위 글자' },
  ]},
  { g: 'B', name: '바탕', items: [
    { id: 'B1', hex: '#FFFFFF', use: '페이지, 카드, 대화상자' },
    { id: 'B2', hex: '#F9F8F7', use: '기본 회색: 난이도 선택 바탕' },
    { id: 'B3', hex: '#EFEFEE', use: '마우스 올림' },
    { id: 'B4', hex: '#E6E5E4', use: '선택 / 누름 (B5 와 같은 색)' },
  ]},
  { g: 'N', name: '숫자', items: [
    { id: 'N1', hex: '#2C2C2B', ref: 'T1', use: '문제에 주어진 숫자' },
    { id: 'N2', hex: '#787774', use: '직접 채운 숫자 (회색, N1 보다 연하게)' },
    { id: 'N3', hex: '#FF4C4B', ref: 'R1', use: '틀린 숫자' },
    { id: 'N4', hex: '#A19E99', ref: 'T2', use: '메모 작은 숫자' },
  ]},
  { g: 'G', name: '칸', items: [
    { id: 'G1', hex: '#FFFFFF', ref: 'B1', use: '보통 칸' },
    { id: 'G2', hex: '#EFEFEE', ref: 'B3', use: '선택한 칸과 같은 행·열·박스 강조 (회색)' },
    { id: 'G3', mix: ['#EDBB00', 0.45], ref: 'Y1 45%', use: '선택한 칸과 같은 숫자 (노랑, G2 보다 진하게)' },
    { id: 'G4', mix: ['#EDBB00', 0.75], ref: 'Y1 75%', use: '선택한 칸 (노랑, 가장 진하게)' },
    { id: 'G5', hex: '#FFEDED', ref: 'R3', use: '충돌하는 칸' },
  ]},
  { g: 'Y', name: '노랑', items: [
    { id: 'Y1', hex: '#EDBB00', use: '기준 노랑: G3·G4 의 바탕(흰색과 섞음), 플레이 버튼' },
    { id: 'Y3', hex: '#E0AF00', use: '플레이 버튼 마우스 올림' },
    { id: 'Y4', hex: '#F69600', use: '완료 불꽃 그라데이션 위, 선택한 완료 날짜의 불꽃 테두리' },
    { id: 'Y5', hex: '#F5AD02', use: '완료 불꽃 그라데이션 가운데' },
    { id: 'Y6', hex: '#F1C600', use: '완료 불꽃 그라데이션 아래' },
    { id: 'Y7', hex: '#F3DD73', use: '완료 불꽃 속 불꽃' },
  ]},
  { g: 'C', name: '무지개', items: [
    { id: 'C1', hex: '#FF6B6B', use: '줄 완성 테두리 무지개 1 (빨강)' },
    { id: 'C2', hex: '#FFA94D', use: '줄 완성 테두리 무지개 2 (주황)' },
    { id: 'C3', hex: '#FCC419', use: '줄 완성 테두리 무지개 3 (노랑)' },
    { id: 'C4', hex: '#51CF66', use: '줄 완성 테두리 무지개 4 (초록)' },
    { id: 'C5', hex: '#4DABF7', use: '줄 완성 테두리 무지개 5 (파랑)' },
    { id: 'C6', hex: '#9775FA', use: '줄 완성 테두리 무지개 6 (보라)' },
  ]},
  { g: 'H', name: '기록 히트맵', items: [
    { id: 'H0', hex: '#EFEFEE', ref: 'B3', use: '완료 0회인 날' },
    { id: 'H1', mix: ['#EDBB00', 0.20], ref: 'Y1 20%', use: '하루 1회 완료' },
    { id: 'H2', mix: ['#EDBB00', 0.40], ref: 'Y1 40%', use: '하루 2회 완료' },
    { id: 'H3', mix: ['#EDBB00', 0.60], ref: 'Y1 60%', use: '하루 3회 완료' },
    { id: 'H4', mix: ['#EDBB00', 0.80], ref: 'Y1 80%', use: '하루 4회 완료' },
    { id: 'H5', hex: '#EDBB00', ref: 'Y1', use: '하루 5회 이상 완료' },
  ]},
  { g: 'L', name: '선', items: [
    { id: 'L1', hex: '#F2F1EF', use: '테두리, 구분선, 보조 버튼 테두리' },
    { id: 'L4', hex: '#D3D2CE', use: '판의 가는 선 (칸 사이)' },
    { id: 'L5', hex: '#55534F', ref: 'L2', use: '판의 굵은 선 (박스 경계, 바깥 테두리)' },
  ]},
  { g: 'I', name: '아이콘', items: [
    { id: 'I1', hex: '#8E8B86', use: '보통 아이콘' },
    { id: 'I3', hex: '#55534F', use: '선택된 도구 아이콘 (메모 켜짐)' },
  ]},
  { g: 'K', name: '버튼', items: [
    { id: 'K1', hex: '#37352F', use: '주 버튼 (새 게임, 계속, 다시 하기)' },
    { id: 'K2', hex: '#55534F', use: '주 버튼 마우스 올림' },
    { id: 'K3', hex: '#FFFFFF', use: '보조 버튼, 숫자 키, 도구 키 (흰 바탕 + L1 테두리 + T1 글자)' },
  ]},
  { g: 'R', name: '빨강', items: [
    { id: 'R1', hex: '#FF4C4B', use: '브랜드 빨강: 달력의 오늘, 처음부터 다시 하기 확인 버튼' },
    { id: 'R3', hex: '#FFEDED', use: '빨강 연한 바탕' },
    { id: 'R4', hex: '#FF8281', use: '달력의 주말·공휴일 날짜' },
  ]},
  { g: 'F', name: '포커스', items: [
    { id: 'F1', hex: '#ABAAA7', use: '키보드 포커스 테두리' },
    { id: 'F2', mix: ['#2C2C2B', 0.06], ref: 'T1 6%', use: '포커스 바깥 3px 옅은 빛' },
  ]},
];
for (const g of groups) for (const c of g.items) if (c.mix) c.hex = mixWhite(...c.mix);
const all = groups.flatMap(g => g.items);

// colors.md
let md = '# Naro 스도쿠 색상표\n\n> `tools/colors_gen.js` 가 만든 파일입니다. 직접 고치지 말고 스크립트 데이터를 고친 뒤 `node tools/colors_gen.js` 를 실행하세요.\n> 반투명 색은 흰색과 섞은 실색으로 고정합니다.\n';
for (const g of groups) {
  md += `\n## ${g.g} ${g.name}\n\n| 번호 | 색 | 참조 | 용도 |\n|---|---|---|---|\n`;
  for (const c of g.items) md += `| ${c.id} | \`${c.hex}\` | ${c.ref || ''} | ${c.use} |\n`;
}
md += '\n## 사용 규칙\n\n1. 진한 색(K1)은 주 버튼에만. 선택 상태는 모두 연회색(B4 / G4), 진한 색 쓰지 않음.\n2. 빨강은 R1 하나. 틀린 숫자(N3)와 버리기 버튼에만.\n3. 마우스: 올림 B3 → 선택 B4 → 누름 B4.\n4. 새 CSS 는 변수만 사용 (`--t1`, `--g3` …). 색 코드를 직접 쓰지 않음.\n5. 그림자(카드·대화상자): `0 0 0 1px #0f0f0f0d, 0 3px 6px #0f0f0f1a, 0 9px 24px #0f0f0f33`.\n';
fs.writeFileSync(path.join(root, 'design/colors.md'), md);

// colors.html
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const dark = hex => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * .299 + (n >> 8 & 255) * .587 + (n & 255) * .114) < 150; };
const html = `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Naro 스도쿠 색상표</title><meta name="claude:search" content="Naro 스도쿠 게임의 색상표. 글자, 바탕, 숫자, 칸, 선, 아이콘, 버튼, 빨강, 포커스 그룹별로 번호가 붙은 색 견본 카드와 색 코드, 용도를 보여준다. 흰 바탕의 조용한 디자인 시스템 색상 팔레트 페이지.">
<style>body{margin:0;padding:32px max(16px,4vw);background:#fff;color:#2C2C2B;font:14px/1.5 -apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo",Pretendard,"Noto Sans KR",sans-serif}
h1{font-size:22px;margin:0 0 4px}p{color:#A19E99;margin:0 0 24px}h2{font-size:15px;margin:28px 0 10px}
.row{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px}
.c{border-radius:12px;box-shadow:0 0 0 1px #0f0f0f0d,0 3px 6px #0f0f0f1a;overflow:hidden}.s{height:72px;padding:10px;font-weight:600}.m{padding:10px;font-size:12px;color:#A19E99}.m b{color:#2C2C2B;font-size:13px}</style></head><body>
<h1>Naro 스도쿠 색상표</h1><p>tools/colors_gen.js 에서 생성</p>
${groups.map(g => `<h2>${g.g} ${esc(g.name)}</h2><div class="row">${g.items.map(c => `<div class="c"><div class="s" style="background:${c.hex};color:${dark(c.hex) ? '#fff' : '#2C2C2B'}">${c.id}</div><div class="m"><b>${c.hex}</b>${c.ref ? ' · ' + esc(c.ref) : ''}<br>${esc(c.use)}</div></div>`).join('')}</div>`).join('\n')}
</body></html>
`;
fs.writeFileSync(path.join(root, 'design/colors.html'), html);

// index.html CSS 변수
const idx = path.join(root, 'index.html');
const src = fs.readFileSync(idx, 'utf8');
const vars = ':root{' + all.map(c => `--${c.id.toLowerCase()}:${c.hex}`).join(';') + '}';
const out = src.replace(/\/\* colors:start \*\/[\s\S]*?\/\* colors:end \*\//, `/* colors:start */${vars}/* colors:end */`);
if (out === src && !src.includes(vars)) console.warn('index.html 에 colors:start 표시가 없습니다');
fs.writeFileSync(idx, out);
console.log(`색 ${all.length}개 → design/colors.md, design/colors.html, index.html`);

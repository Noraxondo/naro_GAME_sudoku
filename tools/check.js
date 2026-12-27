// 자동 점검: node tools/check.js
// 화면 크기 5가지에서 홈·자유 모드·게임을 열어 오류·화면 넘침을 확인하고,
// 실제로 버튼을 눌러 한 판을 끝까지 풀어 본다. Playwright 가 필요하다 (npm i playwright).
// 문제 정답을 알아야 해서 index.html 을 잠시 복사해 확인용 줄 하나를 넣은 .check.html 로 연다 (끝나면 지움).
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const root = path.join(__dirname, '..');
const tmp = path.join(root, '.check.html');
const src = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const hooked = src.replace(/^let busy=false;/m, 'let busy=false;window.__g=k=>eval(k);');
if (hooked === src) { console.error('index.html 에서 "let busy=false;" 줄을 찾지 못함'); process.exit(1); }
fs.writeFileSync(tmp, hooked);

const SIZES = [
  ['iPhone 세로', 393, 759], ['iPhone 가로', 852, 393],
  ['iPad mini 세로', 744, 1133], ['iPad mini 가로', 1133, 744], ['Mac 창', 1000, 700],
];
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? '  ✓ ' : '  ✗ ') + msg); if (!cond) fails++; };

(async () => {
  const browser = await chromium.launch();
  try {
    for (const [name, w, h] of SIZES) {
      console.log(`${name} ${w}×${h}`);
      const page = await browser.newPage({ viewport: { width: w, height: h } });
      page.setDefaultTimeout(5000);
      const errs = [];
      page.on('pageerror', e => errs.push(e.message));
      page.on('requestfailed', r => errs.push('불러오기 실패 ' + r.url()));
      await page.goto('file://' + tmp);
      await page.evaluate(() => localStorage.clear());
      await page.reload();
      await page.waitForTimeout(300);
      const fits = () => page.evaluate(() => {
        const e = document.scrollingElement;
        return e.scrollHeight <= innerHeight + 1 && e.scrollWidth <= innerWidth + 1;
      });
      ok(await fits(), '홈: 한 화면에 들어감');
      await page.click('#tabs button[data-t="free"]'); await page.waitForTimeout(200);
      ok(await fits(), '자유 모드: 한 화면에 들어감');
      await page.click('#freeLvl button[data-l="1"]'); await page.waitForTimeout(300);
      ok(await page.evaluate(() => __g('V.view')) === 'game', '자유 모드 보통 → 게임 열림');
      ok(await fits(), '게임: 한 화면에 들어감');
      await page.click('#tabs button[data-t="my"]').catch(() => {}); // 게임 중에는 메뉴가 숨어 있어야 함
      ok(await page.evaluate(() => document.getElementById('tabs').hidden), '게임 중 아래 메뉴 숨김');
      await page.click('#gBack'); await page.waitForTimeout(200);
      await page.click('#tabs button[data-t="my"]'); await page.waitForTimeout(200);
      ok(await page.evaluate(() => !document.getElementById('vMy').hidden), 'MY 열림');
      ok(errs.length === 0, '오류 없음' + (errs.length ? ': ' + errs.join(' / ') : ''));
      await page.close();
    }

    console.log('한 판 풀기 (iPhone 세로)');
    const page = await browser.newPage({ viewport: { width: 393, height: 759 } });
    page.setDefaultTimeout(5000);
    const errs = [];
    page.on('pageerror', e => errs.push(e.message));
    await page.emulateMedia({ reducedMotion: 'reduce' }); // 완료 물결을 건너뛰어 빨리 끝냄
    await page.goto('file://' + tmp);
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.waitForTimeout(300);
    await page.click('#play'); await page.waitForTimeout(200);
    await page.click('#lvl button[data-l="0"]'); await page.waitForTimeout(300);
    const sol = await page.evaluate(() => __g('S.solution.map((d,i)=>S.puzzle[i]?0:d)'));
    const empty = sol.map((d, i) => [i, d]).filter(([, d]) => d);
    // 일부러 한 번 틀리고 되돌리기
    const [i0, d0] = empty[0];
    await page.click(`#board .c[data-i="${i0}"]`);
    await page.click(`#pad button[data-d="${d0 % 9 + 1}"]`);
    ok(await page.evaluate(() => __g('S.errs')) === 1, '틀린 숫자 → 실수 1');
    await page.click('#undo');
    ok(await page.evaluate(i => __g(`S.val[${i}]`), i0) === 0, '되돌리기');
    // 힌트 한 번
    await page.click('#hint'); await page.waitForTimeout(100);
    ok(await page.evaluate(() => !document.getElementById('tip').hidden), '힌트 창 열림');
    for (let k = 0; k < 4 && await page.evaluate(() => !document.getElementById('tip').hidden); k++) await page.click('#tNext');
    // 일시정지 → 처음부터 → 되돌리기
    await page.click(`#board .c[data-i="${i0}"]`);
    if (await page.evaluate(i => __g(`S.val[${i}]`), i0) === 0) await page.click(`#pad button[data-d="${d0}"]`);
    await page.click('#pause');
    ok(await page.evaluate(() => !document.getElementById('new').hidden), '일시정지 화면에 처음부터 보임');
    await page.click('#new'); await page.click('#dYes');
    ok(await page.evaluate(() => __g('S.val.every((v,i)=>v===S.puzzle[i])')), '처음부터 → 판 비움');
    await page.click('#tUndo');
    ok(await page.evaluate(i => __g(`S.val[${i}]`), i0) === d0, '처음부터 되돌리기');
    if (await page.evaluate(() => __g('S.paused'))) await page.click('#vBtn'); // 계속
    // 남은 칸을 모두 버튼으로 채움
    const left = await page.evaluate(() => __g('S.solution.map((d,i)=>S.val[i]===d?0:d)'));
    for (const [i, d] of left.map((d, i) => [i, d]).filter(([, d]) => d)) {
      await page.click(`#board .c[data-i="${i}"]`);
      await page.click(`#pad button[data-d="${d}"]`);
    }
    await page.waitForTimeout(200);
    ok(await page.evaluate(() => __g('S.done')), '다 풀면 완료');
    ok(await page.evaluate(() => document.getElementById('veil').classList.contains('on')), '완료 화면');
    await page.click('#gBack'); await page.waitForTimeout(200);
    ok(await page.evaluate(() => !!document.querySelector('#days button.td.ok')), '달력 오늘 칸에 완료 표시');
    ok(await page.evaluate(() => /완료/.test(document.querySelector('#tabs button[data-t="cal"]').getAttribute('aria-label'))), '아래 메뉴 달력에 완료 표시');
    await page.reload(); await page.waitForTimeout(300);
    ok(await page.evaluate(() => !!document.querySelector('#days button.td.ok')), '새로 열어도 기록 유지');
    ok(errs.length === 0, '오류 없음' + (errs.length ? ': ' + errs.join(' / ') : ''));
  } finally {
    await browser.close();
    fs.unlinkSync(tmp);
  }
  console.log(fails ? `\n실패 ${fails}개` : '\n모두 통과');
  process.exit(fails ? 1 : 0);
})();

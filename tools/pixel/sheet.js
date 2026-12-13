// 픽셀 스프라이트 미리보기 시트
// 사용: node tools/pixel/sheet.js <팩.js[,팩2.js]> <접두어|all> <출력.png> [배율=4] [배경=#8DBF5A]
// 예:   node tools/pixel/sheet.js tools/pixel/art_build.js b: shots/build.png 4
const path = require('path'), fs = require('fs');
let chromium;
try { ({ chromium } = require('playwright-core')); } catch (e) {
  ({ chromium } = require('C:/Users/Beenie/AppData/Local/Temp/claude/s/110113643663/scratchpad/shot/node_modules/playwright-core'));
}
const [packs, prefix, out, scale = '4', bg = '#8DBF5A'] = process.argv.slice(2);
if (!packs || !out) { console.log('usage: node sheet.js <pack.js[,pack2.js]> <prefix|all> <out.png> [scale] [bg]'); process.exit(1); }
const core = fs.readFileSync(path.join(__dirname, 'px.js'), 'utf8');
const src = packs.split(',').map(p => fs.readFileSync(p, 'utf8')).join('\n;\n');
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const pg = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.setContent(`<html><body style="margin:0;background:${bg};font:11px monospace"><div id=g style="display:flex;flex-wrap:wrap;gap:10px;padding:10px;align-items:flex-end"></div></body></html>`);
  await pg.addScriptTag({ content: core + '\n;\n' + src });
  const res = await pg.evaluate(([prefix, S]) => {
    const names = Object.keys(PXDEF).filter(n => prefix === 'all' || n.startsWith(prefix));
    const G = document.getElementById('g'); const bad = [];
    for (const n of names) {
      let s; try { s = pxS(n); } catch (e) { bad.push(n + ': ' + e.message); continue; }
      const c = document.createElement('canvas'); c.width = s.pw * S; c.height = s.ph * S;
      const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(s.c, 0, 0, c.width, c.height);
      g.strokeStyle = 'rgba(255,0,0,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(s.pax * S - 4, s.pay * S); g.lineTo(s.pax * S + 4, s.pay * S); g.moveTo(s.pax * S, s.pay * S - 4); g.lineTo(s.pax * S, s.pay * S + 4); g.stroke();
      const d = document.createElement('div'); d.style.cssText = 'display:flex;flex-direction:column;align-items:center;color:#fff;text-shadow:0 1px 0 #000';
      d.appendChild(c); const t = document.createElement('span'); t.textContent = n + ` ${s.pw}x${s.ph}`; d.appendChild(t); G.appendChild(d);
    }
    return { n: names.length, bad };
  }, [prefix, +scale]);
  await pg.screenshot({ path: out, fullPage: true });
  console.log('sprites', res.n, 'errors', JSON.stringify(res.bad.concat(errs)));
  await b.close();
})();

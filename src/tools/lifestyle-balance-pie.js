/* lifestyle-balance-pie: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC) { console.error('Shift tools: kit.js must load before lifestyle-balance-pie.js'); return; }
  SC.tags['lifestyle-balance-pie'] = 'shift-balance-pie';
/* <shift-balance-pie> Lifestyle Balance Pie, Tools by Shift Collab */
(() => {
  if (customElements.get('shift-balance-pie')) return;
  const DEFAULTS = ['Work or school', 'Relationships', 'Physical health', 'Rest and sleep', 'Fun and play', 'Personal growth', 'Money', 'Home and space'];
  const MARK = '__MARK__';
  const N = 8, STEP = 360 / N;
  const rad = d => (d - 90) * Math.PI / 180;
  const pt = (r, d) => [+(r * Math.cos(rad(d))).toFixed(2), +(r * Math.sin(rad(d))).toFixed(2)];
  const short = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s);

  function wedge(r, a0, a1) {
    if (r <= 0) return '';
    const [x0, y0] = pt(r, a0), [x1, y1] = pt(r, a1);
    return `M0 0L${x0} ${y0}A${r} ${r} 0 0 1 ${x1} ${y1}Z`;
  }

  // One drawing used on screen, in the PDF and in the PNG.
  function pieSVG(cats, { interactive = false, font = "Poppins,Arial,sans-serif" } = {}) {
    const scores = cats.map(c => c.score);
    const lo = Math.min(...scores), hi = Math.max(...scores), flat = lo === hi;
    let g = '';
    cats.forEach((c, i) => {
      const a0 = i * STEP, a1 = a0 + STEP;
      g += `<path d="${wedge(100, a0, a1)}" fill="#F9F8F6" stroke="none"/>`;
      const fill = !flat && c.score === lo ? '#EEA880' : '#16434A';
      const op = !flat && c.score === lo ? 1 : (!flat && c.score === hi ? 1 : 0.82);
      g += `<path class="w" data-i="${i}" d="${wedge(c.score * 10, a0, a1)}" fill="${fill}" fill-opacity="${op}"${interactive ? ` tabindex="-1"` : ''}/>`;
      if (interactive) g += `<path class="hit" data-i="${i}" d="${wedge(100, a0, a1)}" fill="transparent"/>`;
    });
    let grid = '';
    for (let r = 20; r <= 100; r += 20) grid += `<circle r="${r}" fill="none" stroke="#839794" stroke-opacity="${r === 100 ? .7 : r === 60 ? .45 : .22}" stroke-width="${r === 100 ? 1.2 : .7}"${r === 100 || r === 60 ? '' : ' stroke-dasharray="2 3"'}/>`;
    for (let i = 0; i < N; i++) { const [x, y] = pt(100, i * STEP); grid += `<line x1="0" y1="0" x2="${x}" y2="${y}" stroke="#fff" stroke-width="2"/>`; }
    let labels = '';
    cats.forEach((c, i) => {
      const mid = i * STEP + STEP / 2;
      if (interactive) {
        const [x, y] = pt(113, mid);
        labels += `<g class="hit" data-i="${i}"><circle cx="${x}" cy="${y}" r="9" fill="#F2F2F1" stroke="#16434A" stroke-opacity=".25"/><text x="${x}" y="${y + .5}" text-anchor="middle" dominant-baseline="middle" font-family="${font}" font-size="9.5" font-weight="500" fill="#16434A">${i + 1}</text></g>`;
        return;
      }
      const [x, y] = pt(113, mid);
      const anchor = Math.abs(x) < 8 ? 'middle' : x > 0 ? 'start' : 'end';
      const name = SC.esc(short(c.name.trim() || `Area ${i + 1}`, 18));
      labels += `<text x="${x}" y="${y}" text-anchor="${anchor}" dominant-baseline="middle" font-family="${font}" font-size="10" fill="#16434A"><tspan font-weight="500">${name}</tspan><tspan fill="#5C6C6A"> ${c.score}</tspan></text>`;
    });
    const scale = `<text x="3" y="-56" font-family="${font}" font-size="7" fill="#5C6C6A">5</text><text x="3" y="-96" font-family="${font}" font-size="7" fill="#5C6C6A">10</text>`;
    return `<svg viewBox="${interactive ? '-126 -126 252 252' : '-215 -130 430 260'}" role="img" aria-label="Lifestyle balance pie: ${cats.map(c => SC.esc(c.name) + ' ' + c.score + ' out of 10').join(', ')}" xmlns="http://www.w3.org/2000/svg">${g}${grid}${scale}${labels}</svg>`;
  }

  const CSS = `
.top{display:grid;gap:clamp(20px,3vw,40px);grid-template-columns:minmax(0,1fr)}
@media(min-width:860px){.top{grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);align-items:start}.figcard{position:sticky;top:16px}}
.figcard{padding:clamp(10px,2vw,20px)}
.fig svg{display:block;width:100%;max-width:440px;height:auto;margin:0 auto}
.fig .hit{cursor:pointer}
.fig .w{transition:d .22s var(--ease)}
.rows{display:grid;gap:10px}
.row{display:grid;grid-template-columns:28px minmax(0,1fr) 44px;gap:6px 12px;align-items:center;background:#fff;border-radius:16px;padding:12px 16px;box-shadow:var(--sh)}
.row.lo{box-shadow:inset 3px 0 0 var(--peach),var(--sh)}
.num{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:var(--cloudl);font-weight:500;font-size:13px;color:var(--ivy)}
.row input[type=text]{border:0;border-bottom:1px solid transparent;border-radius:0;padding:4px 0;font-weight:500;background:transparent}
.row input[type=text]:hover{border-bottom-color:var(--line2)}
.row input[type=text]:focus-visible{outline:2px solid var(--ivy);outline-offset:2px;border-radius:4px}
.row .val{text-align:right}
.row input[type=range]{grid-column:2/4}
.row{grid-template-columns:28px minmax(0,1fr) 40px}
@media(min-width:520px){.row{grid-template-columns:28px minmax(0,.85fr) minmax(0,1.15fr) 34px;padding:10px 16px}.row .num{grid-area:1/1}.row input[type=text]{grid-area:1/2}.row input[type=range]{grid-area:1/3}.row .val{grid-area:1/4}}
.scalehint{display:flex;justify-content:space-between;font-size:12px;color:var(--stone8);grid-column:2/4;margin-top:-4px}
.hint{font-size:13.5px;color:var(--stone8);margin:0 0 12px}
.sum{display:grid;gap:14px;grid-template-columns:minmax(0,1fr);margin-top:clamp(24px,3vw,36px)}
@media(min-width:640px){.sum{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
.sum ul{list-style:none;margin:0;padding:0}
.sum li{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid var(--line)}
.sum li:last-child{border-bottom:0}
.sum li b{font-weight:500}
.dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:8px}
.plan{margin-top:14px}
.plan label{display:block;margin:0 0 4px}
.plan .sub{font-size:14px;color:var(--stone8);margin:0 0 12px}
`;

  class ShiftBalancePie extends HTMLElement {
    constructor() {
      super();
      this.root = this.attachShadow({ mode: 'closed' });
      this.reset();
    }
    reset() {
      this.cats = DEFAULTS.map(name => ({ name, score: 5 }));
      this.plan = '';
    }
    connectedCallback() { SC.loadFonts(); this.render(); }

    render() {
      const r = this.root;
      r.innerHTML = `<style>${SC.BASE_CSS}${CSS}</style>
<div class="wrap">
  ${SC.head('Lifestyle balance <em>pie</em>', 'A quick check-in on where your time and energy are going. Name the eight parts of your life that matter most to you, then rate how satisfied you feel with each one right now.', MARK)}
  <div class="top">
    <div class="card figcard">
      <div class="fig" id="fig"></div>
      <div class="legend" style="padding:4px 10px 6px"><span><i style="background:#16434A"></i>Your rating</span><span><i style="background:#EEA880"></i>Lowest right now</span></div>
    </div>
    <div>
      <p class="hint">Rename any area to fit your life. 0 means not satisfied at all, 10 means fully satisfied.</p>
      <div class="rows" id="rows">${this.cats.map((c, i) => `
        <div class="row" data-i="${i}">
          <span class="num">${i + 1}</span>
          <input type="text" id="n${i}" value="${SC.esc(c.name)}" maxlength="40" autocomplete="off" aria-label="Name for area ${i + 1}">
          <span class="val numeral" id="v${i}" aria-hidden="true">${c.score}</span>
          <input type="range" id="s${i}" min="0" max="10" step="1" value="${c.score}" style="--p:${c.score * 10}%" aria-label="Satisfaction with ${SC.esc(c.name)}, 0 to 10">
        </div>`).join('')}
      </div>
    </div>
  </div>
  <div class="sum">
    <div class="card"><p class="label"><span class="dot" style="background:#EEA880"></span>Lowest areas</p><ul id="lo"></ul></div>
    <div class="card"><p class="label"><span class="dot" style="background:#16434A"></span>Highest areas</p><ul id="hi"></ul></div>
  </div>
  <div class="card plan">
    <label for="plan"><h3>Your <em>plan</em></h3></label>
    <p class="sub">Pick one area that scored lower. What's one small, realistic step you could take this week? It helps to name when and where you'll do it.</p>
    <textarea id="plan" autocomplete="off" placeholder="For example: Two evenings this week, phone off by 10 and in bed by 10:30.">${SC.esc(this.plan)}</textarea>
  </div>
  ${SC.foot('Adapted from the Lifestyle Balance Pie, SMART Recovery © 2021.', `<div class="actions">
      <button class="btn" id="pdf" type="button">${SC.ICON.download}Save as PDF</button>
      <button class="btn ghost" id="png" type="button">Download image</button>
      <button class="btn quiet" id="reset" type="button">Start over</button>
    </div>${SC.toastEl(SC.PREVIEW)}`)}
</div>`;
      this.bind();
      this.update();
    }

    bind() {
      const r = this.root, $ = s => r.getElementById(s);
      this.cats.forEach((c, i) => {
        $('n' + i).addEventListener('input', e => { c.name = e.target.value; $('s' + i).setAttribute('aria-label', `Satisfaction with ${c.name || 'area ' + (i + 1)}, 0 to 10`); this.update(); });
        $('s' + i).addEventListener('input', e => { c.score = +e.target.value; e.target.style.setProperty('--p', c.score * 10 + '%'); $('v' + i).textContent = c.score; this.update(); });
      });
      $('fig').addEventListener('click', e => { const p = e.target.closest('[data-i]'); if (p) $('s' + p.dataset.i).focus(); });
      $('plan').addEventListener('input', e => { this.plan = e.target.value; });
      $('pdf').addEventListener('click', () => this.savePDF());
      $('png').addEventListener('click', () => this.savePNG());
      $('reset').addEventListener('click', e => SC.confirmReset(e.currentTarget, 'Start over', () => { this.reset(); this.render(); }));
    }

    extremes() {
      const s = this.cats.map(c => c.score), lo = Math.min(...s), hi = Math.max(...s);
      const named = this.cats.map((c, i) => ({ name: c.name.trim() || `Area ${i + 1}`, score: c.score, i }));
      return { lo, hi, flat: lo === hi, los: named.filter(c => c.score === lo), his: named.filter(c => c.score === hi) };
    }

    update() {
      const r = this.root, x = this.extremes();
      r.getElementById('fig').innerHTML = pieSVG(this.cats, { interactive: true });
      r.querySelectorAll('.row').forEach((row, i) => row.classList.toggle('lo', !x.flat && this.cats[i].score === x.lo));
      const li = arr => arr.map(c => `<li><b>${SC.esc(c.name)}</b><span class="numeral">${c.score}<small> / 10</small></span></li>`).join('');
      r.getElementById('lo').innerHTML = x.flat ? '<li>Everything is at the same level right now.</li>' : li(x.los);
      r.getElementById('hi').innerHTML = x.flat ? '<li>Move a few sliders to see where things stand.</li>' : li(x.his);
    }

    toast(msg) { const t = this.root.getElementById('toast'); t.textContent = msg; }

    savePDF() {
      if (SC.inFrame) { this.toast('Saving works once this is embedded on shiftcollab.com. In this preview it is switched off.'); }
      const x = this.extremes();
      const rows = arr => arr.map(c => `<tr><td>${SC.esc(c.name)}</td><td class="n">${c.score} / 10</td></tr>`).join('');
      SC.printSheet(SC.sheet('Lifestyle Balance Pie', `
<div class="fig">${pieSVG(this.cats)}</div>
<table><thead><tr><th>Lowest life category</th><th class="n">Score</th></tr></thead><tbody>${x.flat ? '<tr><td colspan="2">All areas scored the same</td></tr>' : rows(x.los)}</tbody></table>
<table><thead><tr><th>Highest life category</th><th class="n">Score</th></tr></thead><tbody>${x.flat ? '<tr><td colspan="2">All areas scored the same</td></tr>' : rows(x.his)}</tbody></table>
<h2>Plan</h2><div class="box">${SC.nl(this.plan) || '&nbsp;'}</div>
<h2>All areas</h2><table><tbody>${this.cats.map((c, i) => `<tr><td>${i + 1}. ${SC.esc(c.name.trim() || 'Area ' + (i + 1))}</td><td class="n">${c.score} / 10</td></tr>`).join('')}</tbody></table>`, 'Adapted from the Lifestyle Balance Pie, SMART Recovery © 2021'));
    }

    savePNG() {
      const W = 1200, H = 900;
      const inner = pieSVG(this.cats, { font: 'Arial,sans-serif' }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="#E7E6E1"/>
<text x="60" y="88" font-family="Georgia,serif" font-size="48" fill="#16434A">Lifestyle Balance Pie</text>
<text x="60" y="128" font-family="Arial,sans-serif" font-size="20" fill="#5C6C6A">${SC.esc(SC.today())}</text>
<rect x="60" y="160" width="1080" height="660" rx="28" fill="#ffffff"/>
<g transform="translate(600 490) scale(2.45)">${inner}</g>
<text x="60" y="862" font-family="Arial,sans-serif" font-size="18" fill="#5C6C6A">Tools by Shift Collab · shiftcollab.com</text>
</svg>`;
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas'); c.width = W; c.height = H;
        c.getContext('2d').drawImage(img, 0, 0);
        c.toBlob(b => {
          if (!b) return this.toast('Sorry, the image could not be created in this browser.');
          SC.download(`lifestyle-balance-pie-${SC.fileDate()}.png`, b);
          this.toast(SC.inFrame ? 'Downloads work once this is embedded on shiftcollab.com.' : 'Image saved to your downloads.');
        }, 'image/png');
      };
      img.onerror = () => this.toast('Sorry, the image could not be created in this browser.');
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }
  }
  customElements.define('shift-balance-pie', ShiftBalancePie);
})();

})();

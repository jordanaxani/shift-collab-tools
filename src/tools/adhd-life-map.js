/* adhd-life-map: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC) { console.error('Shift tools: kit.js must load before adhd-life-map.js'); return; }
  SC.tags['adhd-life-map'] = 'shift-life-map';
/* <shift-life-map> ADHD Life Map, Tools by Shift Collab */
(() => {
  if (customElements.get('shift-life-map')) return;
  const MARK = '__MARK__';
  const DOM = [
    ['romance', 'Romantic and dating life', 'Romance'],
    ['relate', 'Relationships with family and friends', 'Relationships'],
    ['work', 'Work or school', 'Work / school'],
    ['fun', 'Hobbies, fun and rest', 'Fun and rest'],
    ['emotion', 'Emotions and self-esteem', 'Emotions'],
    ['time', 'Time management and planning', 'Time'],
    ['health', 'Health and wellbeing', 'Health'],
    ['home', 'Home and daily life', 'Home']
  ];
  const LV = ['Not at all', 'A little', 'Some', 'Quite a bit', 'A lot', 'Almost always'];
  const RING = ['#FBE5D9', '#F5CEB7', '#EEA880', '#D58A5E', '#B36E48'];
  const Q = [
    ['q1', 'Which areas felt most shaded in?'],
    ['q2', 'What surprised you?'],
    ['q3', 'What do you want to work on in therapy?'],
    ['q4', 'What small shift would feel meaningful this week?']
  ];
  const blank = () => ({ lv: {}, q1: '', q2: '', q3: '', q4: '' });

  const CSS = `
.card + .card{margin-top:14px}
.card h3{margin-bottom:6px}
.sub{color:var(--stone8);font-size:15px;margin:0 0 16px}
.top{display:grid;gap:clamp(18px,3vw,32px);grid-template-columns:minmax(0,1fr)}
@media(min-width:900px){.top{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start}.wheel{position:sticky;top:16px}}
.wheel svg{display:block;width:100%;max-width:480px;margin:0 auto;height:auto}
.cell{cursor:pointer}
.cell:hover path{stroke:#16434A;stroke-width:1.5}
.cell:focus{outline:none}
.cell:focus-visible path{stroke:#16434A;stroke-width:3}
.wnote{text-align:center;font-size:13.5px;color:var(--stone8);margin:6px auto 0;max-width:none}
.rows{display:grid;gap:10px}
.row{display:grid;gap:8px}
.row .rl{display:flex;justify-content:space-between;gap:10px;font-size:15px}
.row .rl b{font-weight:500}
.row .rl span{font-size:13px;color:var(--stone8)}
.lv{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px}
.lv button{all:unset;box-sizing:border-box;cursor:pointer;height:34px;border-radius:8px;border:1px solid var(--line2);background:#fff;display:grid;place-items:center;font:400 12.5px/1 'Poppins',Arial,sans-serif;color:var(--ivy)}
.lv button:hover{background:var(--cloudl)}
.lv button.on{border-color:transparent}
.lv button[aria-checked=true]{outline:2px solid var(--ivy);outline-offset:1px}
.lv button:focus-visible{outline:2px solid var(--ivy);outline-offset:2px}
.legend{justify-content:center;margin-top:8px}
.qs{display:grid;gap:14px;grid-template-columns:minmax(0,1fr)}
@media(min-width:760px){.qs{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
.f label{display:block;font:400 21px/1.3 'Cormorant Garamond',Georgia,serif;margin:0 0 8px}
.f textarea{min-height:96px}
.f .fill{margin-top:8px}
.tops{margin:0 0 14px;font-size:15px;max-width:none}
.tops b{font-weight:500}
`;

  class ShiftLifeMap extends HTMLElement {
    constructor() { super(); this.root = this.attachShadow({ mode: 'closed' }); this.s = blank(); }
    connectedCallback() { SC.loadFonts(); this.render(); }

    svg(print) {
      const s = this.s, C = 240, R0 = 26, W = 34, N = DOM.length, font = 'Poppins,Arial,sans-serif';
      const pt = (r, a) => [C + r * Math.cos(a * Math.PI / 180), C + r * Math.sin(a * Math.PI / 180)];
      const f = n => n.toFixed(1);
      const sector = (r0, r1, a0, a1) => { const [x0, y0] = pt(r1, a0), [x1, y1] = pt(r1, a1), [x2, y2] = pt(r0, a1), [x3, y3] = pt(r0, a0); return `M${f(x0)} ${f(y0)}A${r1} ${r1} 0 0 1 ${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}A${r0} ${r0} 0 0 0 ${f(x3)} ${f(y3)}Z`; };
      let out = '';
      DOM.forEach(([k, name, short], i) => {
        const a = -90 + i * 360 / N, a0 = a - 180 / N, a1 = a + 180 / N, lv = s.lv[k] || 0;
        for (let ring = 1; ring <= 5; ring++) {
          const on = ring <= lv, r0 = R0 + (ring - 1) * W, r1 = r0 + W;
          out += `<g class="cell" ${print ? '' : `role="button" tabindex="${ring === 1 ? 0 : -1}" data-k="${k}" data-r="${ring}" aria-label="${name}: ${LV[ring]}" aria-pressed="${lv === ring}"`}><path d="${sector(r0, r1, a0, a1)}" fill="${on ? RING[ring - 1] : '#F4F3EF'}" stroke="#fff" stroke-width="1.5"/></g>`;
        }
        const [lx, ly] = pt(R0 + 5 * W + 20, a), anchor = Math.abs(Math.cos(a * Math.PI / 180)) < 0.2 ? 'middle' : Math.cos(a * Math.PI / 180) > 0 ? 'start' : 'end';
        out += `<text x="${f(lx)}" y="${f(ly)}" text-anchor="${anchor}" dominant-baseline="central" font-family="${font}" font-size="16" font-weight="500" fill="#16434A">${short}</text>`;
      });
      return `<svg viewBox="-110 0 700 480" ${print ? '' : 'role="group" aria-label="Life map. Tap a ring to show how much ADHD gets in the way in that area."'} xmlns="http://www.w3.org/2000/svg">${out}<circle cx="${C}" cy="${C}" r="${R0 - 2}" fill="#16434A"/><text x="${C}" y="${C}" text-anchor="middle" dominant-baseline="central" font-family="'Cormorant Garamond',Georgia,serif" font-size="15" fill="#E7E6E1">You</text></svg>`;
    }

    render() {
      const r = this.root, s = this.s;
      r.innerHTML = `<style>${SC.BASE_CSS}${CSS}</style>
<div class="wrap">
  ${SC.head('ADHD life <em>map</em>', 'A visual way to see how ADHD may be affecting different parts of your life. For each area, shade from the centre (it gets in the way a little) out to the edge (it gets in the way a lot). Then reflect on what stands out, and what you’d like support with.', MARK)}
  <div class="card">
    <p class="label">1 · Shade your map</p>
    <div class="top">
      <div class="wheel"><div id="wheel"></div><p class="wnote">Tap a ring, or use the scale beside it. Tap the same ring again to clear it.</p>
        <div class="legend">${LV.slice(1).map((l, i) => `<span><i style="background:${RING[i]}"></i>${l}</span>`).join('')}</div></div>
      <div><p class="sub" style="margin-bottom:12px">How much does ADHD get in the way here?</p><div class="rows" id="rows"></div></div>
    </div>
  </div>
  <div class="card">
    <p class="label">2 · Reflect</p><h3>What does your map <em>show?</em></h3>
    <p class="tops" id="tops"></p>
    <div class="qs">${Q.map(([k, l]) => `<div class="f"><label for="${k}">${l}</label><textarea id="${k}" data-t="${k}" autocomplete="off">${SC.esc(s[k])}</textarea>${k === 'q1' ? '<button type="button" class="btn quiet fill" id="fill" hidden>Use my most shaded areas</button>' : ''}</div>`).join('')}</div>
  </div>
  ${SC.foot('Adapted from the Shift Collab ADHD Life Map: Circle Reflection Worksheet. Bring it to therapy to guide the conversation and set goals.', `<div class="actions">
      <button class="btn" id="pdf" type="button">${SC.ICON.download}Save as PDF</button>
      <button class="btn quiet" id="reset" type="button">Start over</button>
    </div>${SC.toastEl(SC.PREVIEW)}`)}
</div>`;
      r.querySelectorAll('[data-t]').forEach(t => t.addEventListener('input', () => { s[t.dataset.t] = t.value; }));
      r.getElementById('fill').addEventListener('click', () => {
        const t = r.getElementById('q1'), names = this.top().map(([k, n]) => n.toLowerCase());
        t.value = (t.value.trim() ? t.value.trim() + '\n' : '') + names.join(', ').replace(/^./, c => c.toUpperCase()) + '.'; s.q1 = t.value; t.focus();
      });
      r.getElementById('pdf').addEventListener('click', () => this.savePDF());
      r.getElementById('reset').addEventListener('click', e => SC.confirmReset(e.currentTarget, 'Start over', () => { this.s = blank(); this.render(); }));
      this.update();
    }

    set(k, v, from) {
      const s = this.s; s.lv[k] = (from === 'wheel' && s.lv[k] === v) ? v - 1 : v; this.update();
      const sel = from === 'wheel' ? `#wheel [data-k="${k}"][data-r="${Math.max(1, s.lv[k] || 1)}"]` : `[data-lv="${k}"][data-v="${s.lv[k]}"]`;
      const el = this.root.querySelector(sel); if (el) el.focus();
    }

    top() {
      const s = this.s, rated = DOM.filter(([k]) => (s.lv[k] || 0) > 0);
      if (!rated.length) return [];
      const max = Math.max(...rated.map(([k]) => s.lv[k]));
      return rated.filter(([k]) => s.lv[k] >= Math.max(3, max - 1)).sort((a, b) => s.lv[b[0]] - s.lv[a[0]]).map(([k, n]) => [k, n]);
    }

    update() {
      const r = this.root, s = this.s;
      r.getElementById('wheel').innerHTML = this.svg();
      r.querySelectorAll('#wheel .cell').forEach(g => {
        g.addEventListener('click', () => this.set(g.dataset.k, +g.dataset.r, 'wheel'));
        g.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.set(g.dataset.k, +g.dataset.r, 'wheel'); }
          const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
          if (d) { e.preventDefault(); const nr = Math.min(5, Math.max(1, +g.dataset.r + d)); const n = r.querySelector(`#wheel [data-k="${g.dataset.k}"][data-r="${nr}"]`); if (n) n.focus(); }
        });
      });
      r.getElementById('rows').innerHTML = DOM.map(([k, name]) => { const lv = s.lv[k] || 0; return `<div class="row"><div class="rl"><b id="dl-${k}">${name}</b><span>${s.lv[k] == null ? 'Not rated' : LV[lv]}</span></div><div class="lv" role="radiogroup" aria-labelledby="dl-${k}">${LV.map((l, v) => `<button type="button" role="radio" data-lv="${k}" data-v="${v}" aria-checked="${s.lv[k] === v}" aria-label="${l}" class="${v && v <= lv ? 'on' : ''}" style="${v && v <= lv ? `background:${RING[v - 1]}` : ''}" tabindex="${(s.lv[k] ?? 0) === v ? 0 : -1}">${v ? v * 20 + '%' : '0'}</button>`).join('')}</div></div>`; }).join('');
      r.querySelectorAll('[data-lv]').forEach(b => {
        b.addEventListener('click', () => this.set(b.dataset.lv, +b.dataset.v, 'list'));
        b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); this.set(b.dataset.lv, Math.min(5, Math.max(0, +b.dataset.v + d)), 'list'); } });
      });
      const top = this.top(), rated = DOM.filter(([k]) => s.lv[k] != null).length;
      r.getElementById('tops').innerHTML = top.length ? `Most shaded: <b>${top.map(([, n]) => SC.esc(n.toLowerCase())).join(', ')}</b>.` : rated ? 'Nothing is shaded heavily so far. That’s worth noticing too.' : 'Shade a few areas and the ones that stand out show up here.';
      r.getElementById('fill').hidden = !top.length;
    }

    toast(m) { const t = this.root.getElementById('toast'); if (t) t.textContent = m; }

    savePDF() {
      if (SC.inFrame) this.toast(SC.PREVIEW);
      const s = this.s;
      SC.printSheet(SC.sheet('ADHD Life Map', `
<style>#sc-print-root .lm td,#sc-print-root .lm th{padding:3px 8px;font-size:9.5pt}</style><div class="fig" style="width:42%;margin:0 auto 4px">${this.svg(true)}</div>
<table class="lm"><thead><tr><th>Area</th><th style="width:30%">How much ADHD gets in the way</th></tr></thead><tbody>${DOM.map(([k, n]) => `<tr><td>${n}</td><td>${s.lv[k] == null ? '·' : `${LV[s.lv[k]]}${s.lv[k] ? ` (${s.lv[k] * 20}%)` : ''}`}</td></tr>`).join('')}</tbody></table>
${Q.map(([k, l]) => `<p class="lbl">${l}</p><div class="box" style="min-height:28px">${SC.nl(s[k]) || '&nbsp;'}</div>`).join('')}`, 'Adapted from the Shift Collab ADHD Life Map worksheet'));
    }
  }
  customElements.define('shift-life-map', ShiftLifeMap);
})();

})();

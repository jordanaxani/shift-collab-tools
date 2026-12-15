/* emotion-thermometer: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC) { console.error('Shift tools: kit.js must load before emotion-thermometer.js'); return; }
  SC.tags['emotion-thermometer'] = 'shift-thermometer';
(() => {
  if (customElements.get('shift-thermometer')) return;
  const MARK = '__MARK__';
  const COLS = [['body', 'In my body'], ['mind', 'In my mind'], ['do', 'What I do'], ['help', 'What can help']];
  // Example from the Shift Collab worksheet, shown as placeholder hints.
  const EX = {
    10: ['Chest tight, can’t catch my breath', 'I can’t handle this', 'Snap at people or walk out', 'Step away somewhere quiet and breathe out slowly'],
    9: ['Shaky, queasy', 'Everything is going wrong', 'Shut down and stop replying', 'Ground myself: 5 things I see, 4 I hear'],
    8: ['Jaw clenched, face hot', 'Nobody gets it', 'Push people away', 'Name the feeling and ask for a few minutes'],
    7: ['Heart pounding', 'This is way too much', 'Pace, check my phone over and over', 'One minute of box breathing'],
    6: ['Restless legs', 'I’m falling behind', 'Rush through everything', 'Write a quick list and pick one thing'],
    5: ['Shallow breathing', 'What if this goes badly?', 'Overplan and double-check', 'Check the facts: what do I actually know?'],
    4: ['Tight shoulders', 'There’s a lot on my plate', 'Skip my breaks', 'Stretch and take a real lunch break'],
    3: ['A little tense', 'I’ve mostly got this', 'Keep working steadily', 'Keep up my usual routines'],
    2: ['Relaxed', 'Things are okay', 'Chat with coworkers', ''],
    1: ['Settled, breathing easy', 'I’m okay', 'Read, go for a walk, see people I love', '']
  };
  const ZONE = l => l >= 7 ? 'Running hot' : l >= 4 ? 'Warming up' : 'Settled';
  const mix = (a, b, t) => '#' + [0, 2, 4].map(i => Math.round(parseInt(a.substr(i + 1, 2), 16) * (1 - t) + parseInt(b.substr(i + 1, 2), 16) * t).toString(16).padStart(2, '0')).join('');
  const heat = l => l <= 5 ? mix('#E9EEED', '#FBE5D9', (l - 1) / 4) : mix('#FBE5D9', '#EEA880', (l - 5) / 5);
  const blank = () => { const lv = {}; for (let l = 1; l <= 10; l++) lv[l] = { body: '', mind: '', do: '', help: '' }; return { lv, sel: 5 }; };
  const filled = x => COLS.some(([k]) => x[k].trim());

  const CSS = `
.card + .card{margin-top:14px}
.grid{display:grid;gap:clamp(16px,3vw,32px);grid-template-columns:minmax(0,1fr)}
@media(min-width:760px){.grid{grid-template-columns:200px minmax(0,1fr)}}
.therm{display:grid;gap:6px;align-content:start}
.lv{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:36px minmax(0,1fr) 18px;align-items:center;gap:8px;min-height:40px;padding:6px 12px;border-radius:12px;border:2px solid transparent;color:var(--ivy);font:300 14px/1.2 'Poppins',Arial,sans-serif}
.lv b{font:400 24px/1 'Cormorant Garamond',Georgia,serif;font-variant-numeric:lining-nums}
.lv[aria-pressed=true]{border-color:var(--ivy)}
.lv:focus-visible{outline:2px solid var(--ivy);outline-offset:2px}
.lv .ok svg{width:16px;height:16px;stroke:currentColor;stroke-width:2.2;fill:none;stroke-linecap:round;stroke-linejoin:round}
.lv .z{font-size:12px;color:var(--ivy)}
@media(max-width:759px){.therm{grid-template-columns:repeat(5,minmax(0,1fr))}.lv{grid-template-columns:1fr;justify-items:center;padding:6px 2px}.lv .z,.lv .ok{display:none}}
.ed h3{margin:0 0 4px}
.ed .sub{color:var(--stone8);font-size:15px;margin:0 0 16px}
.fields{display:grid;gap:14px;grid-template-columns:minmax(0,1fr)}
@media(min-width:640px){.fields{grid-template-columns:repeat(2,minmax(0,1fr))}}
.fields label{display:block;font-weight:500;font-size:14px;margin:0 0 6px}
.fields textarea{min-height:84px}
.nav{display:flex;justify-content:space-between;gap:10px;margin-top:16px;flex-wrap:wrap}
.ov{display:grid;gap:0}
.or{display:grid;grid-template-columns:48px minmax(0,1fr);gap:4px 14px;padding:12px 0;border-top:1px solid var(--line)}
.or:first-child{border-top:0}
.or .num{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;font:400 22px/1 'Cormorant Garamond',Georgia,serif}
.or dl{margin:0;display:grid;gap:2px 12px;grid-template-columns:minmax(0,1fr)}
@media(min-width:640px){.or dl{grid-template-columns:repeat(4,minmax(0,1fr))}}
.or dt{font:500 11px/1.4 'Poppins',Arial,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:var(--stone8)}
.or dd{margin:0 0 6px;font-size:14.5px;overflow-wrap:anywhere}
.zl{font:500 12px/1.4 'Poppins',Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--stone8);margin:16px 0 4px}
.zl:first-child{margin-top:0}
.empty{font-size:15px;color:var(--stone8);font-style:italic;max-width:none}
.count{font-size:14px;color:var(--stone8);margin:0 0 12px;max-width:none}
`;

  class ShiftThermometer extends HTMLElement {
    constructor() { super(); this.root = this.attachShadow({ mode: 'closed' }); this.s = blank(); }
    connectedCallback() { SC.loadFonts(); this.render(); }

    render() {
      const r = this.root;
      r.innerHTML = `<style>${SC.BASE_CSS}${CSS}</style>
<div class="wrap">
  ${SC.head('Turning down the <em>heat</em>', 'Feelings build in stages. Map what each level looks like for you, from 1 (calm and settled) to 10 (completely overwhelmed), and plan what can help at each one. The earlier you notice the heat rising, the easier it is to cool down.', MARK)}
  <div class="card">
    <p class="label">1 · Build your thermometer</p>
    <div class="grid">
      <div class="therm" id="therm" role="group" aria-label="Choose a level"></div>
      <div class="ed" id="ed"></div>
    </div>
  </div>
  <div class="card">
    <p class="label">2 · Your cool-down plan</p><h3>Hottest <em>first</em></h3>
    <div id="ov" style="margin-top:14px"></div>
  </div>
  ${SC.foot('Based on the Subjective Units of Distress Scale (Wolpe, J., 1969, The Practice of Behavior Therapy). Adapted from the Shift Collab Turning Down the Heat worksheet.', `<div class="actions">
      <button class="btn" id="pdf" type="button">${SC.ICON.download}Save as PDF</button>
      <button class="btn quiet" id="reset" type="button">Start over</button>
    </div>${SC.toastEl(SC.PREVIEW)}`)}
</div>`;
      this.drawTherm(); this.drawEd(); this.drawOv();
      r.getElementById('pdf').addEventListener('click', () => this.savePDF());
      r.getElementById('reset').addEventListener('click', e => SC.confirmReset(e.currentTarget, 'Start over', () => { this.s = blank(); this.render(); }));
    }

    drawTherm() {
      const r = this.root, s = this.s;
      const el = r.getElementById('therm');
      el.innerHTML = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map(l => `<button type="button" class="lv" data-lv="${l}" aria-pressed="${s.sel === l}" style="background:${heat(l)}"><b>${l}</b><span class="z">${l === 10 ? 'Overwhelmed' : l === 1 ? 'Calm' : ''}</span><span class="ok">${filled(s.lv[l]) ? SC.ICON.check : ''}</span><span class="sr" data-sr>${this.al(l)}</span></button>`).join('');
      el.querySelectorAll('[data-lv]').forEach(b => b.addEventListener('click', () => { this.select(+b.dataset.lv); }));
      el.addEventListener('keydown', e => {
        if (!['ArrowUp', 'ArrowDown'].includes(e.key)) return;
        e.preventDefault(); const n = Math.min(10, Math.max(1, s.sel + (e.key === 'ArrowUp' ? 1 : -1)));
        this.select(n); r.querySelector(`[data-lv="${n}"]`).focus();
      });
    }

    al(l) { return `, ${ZONE(l).toLowerCase()}${filled(this.s.lv[l]) ? ', filled in' : ''}`; }

    select(l) { this.s.sel = l; this.drawTherm(); this.drawEd(); }

    drawEd() {
      const r = this.root, s = this.s, l = s.sel, x = s.lv[l];
      const el = r.getElementById('ed');
      el.innerHTML = `<h3>Level ${l} <em>· ${ZONE(l).toLowerCase()}</em></h3>
      <p class="sub">${l >= 8 ? 'When the heat is this high, what helps should be quick and simple.' : l >= 4 ? 'This is often the best moment to step in, before it builds.' : 'What does calm look like for you? These are things to protect.'}</p>
      <div class="fields">${COLS.map(([k, n], i) => `<div><label for="f-${k}">${n}</label><textarea id="f-${k}" data-k="${k}" maxlength="200" placeholder="${EX[l][i] ? 'e.g. ' + SC.esc(EX[l][i]) : ''}">${SC.esc(x[k])}</textarea></div>`).join('')}</div>
      <div class="nav"><button class="btn ghost" type="button" id="dn" ${l === 1 ? 'disabled' : ''}>${SC.ICON.arrowL}Level ${Math.max(1, l - 1)}</button><button class="btn ghost" type="button" id="up" ${l === 10 ? 'disabled' : ''}>Level ${Math.min(10, l + 1)}${SC.ICON.arrowR}</button></div>`;
      el.querySelectorAll('[data-k]').forEach(t => t.addEventListener('input', () => {
        const was = filled(x); x[t.dataset.k] = t.value; this.drawOv();
        if (was !== filled(x)) { const b = r.querySelector(`[data-lv="${l}"]`); b.querySelector('.ok').innerHTML = filled(x) ? SC.ICON.check : ''; b.querySelector('[data-sr]').textContent = this.al(l); }
      }));
      r.getElementById('dn').addEventListener('click', () => { this.select(l - 1); r.getElementById('f-body').focus(); });
      r.getElementById('up').addEventListener('click', () => { this.select(l + 1); r.getElementById('f-body').focus(); });
    }

    levels() { return [10, 9, 8, 7, 6, 5, 4, 3, 2, 1].filter(l => filled(this.s.lv[l])); }

    drawOv() {
      const el = this.root.getElementById('ov'), ls = this.levels();
      if (!ls.length) { el.innerHTML = '<p class="empty">The levels you fill in show up here, grouped from hottest to calmest.</p>'; return; }
      let z = '';
      el.innerHTML = `<p class="count">${ls.length} of 10 levels mapped.${ls.length < 10 ? ' Tip: the middle levels are where small changes help most.' : ''}</p><div class="ov">` + ls.map(l => {
        const x = this.s.lv[l], zh = ZONE(l) !== z ? `<p class="zl">${(z = ZONE(l))}</p>` : '';
        return `${zh}<div class="or"><span class="num" style="background:${heat(l)}">${l}</span><dl>${COLS.map(([k, n]) => `<div><dt>${n}</dt><dd>${SC.esc(x[k]) || '·'}</dd></div>`).join('')}</dl></div>`;
      }).join('') + '</div>';
    }

    toast(m) { const t = this.root.getElementById('toast'); if (t) t.textContent = m; }

    savePDF() {
      if (SC.inFrame) this.toast(SC.PREVIEW);
      const s = this.s;
      SC.printSheet(SC.sheet('Turning Down the Heat', `
<table><thead><tr><th style="width:7%">Level</th>${COLS.map(([, n]) => `<th>${n}</th>`).join('')}</tr></thead><tbody>
${[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map(l => `<tr style="vertical-align:top"><td style="background:${heat(l)};font-weight:500;text-align:center">${l}</td>${COLS.map(([k]) => `<td>${SC.esc(s.lv[l][k]) || '&nbsp;'}</td>`).join('')}</tr>`).join('')}
</tbody></table>
<p class="lbl">1 is calm and settled. 10 is completely overwhelmed.</p>`, 'Based on the Subjective Units of Distress Scale (Wolpe, 1969)'));
    }
  }
  customElements.define('shift-thermometer', ShiftThermometer);
})();
})();

/* wheel-of-emotions: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC) { console.error('Shift tools: kit.js must load before wheel-of-emotions.js'); return; }
  SC.tags['wheel-of-emotions'] = 'shift-emotion-wheel';
/* <shift-emotion-wheel> Wheel of Emotions (after Plutchik), Tools by Shift Collab */
(() => {
  if (customElements.get('shift-emotion-wheel')) return;
  const MARK = '__MARK__';
  // Clockwise from the top. Each: family, [mild, basic, intense]
  const FAM = [
    ['Joy', ['Serenity', 'Joy', 'Ecstasy']],
    ['Trust', ['Acceptance', 'Trust', 'Admiration']],
    ['Fear', ['Apprehension', 'Fear', 'Terror']],
    ['Surprise', ['Distraction', 'Surprise', 'Amazement']],
    ['Sadness', ['Pensiveness', 'Sadness', 'Grief']],
    ['Disgust', ['Boredom', 'Disgust', 'Loathing']],
    ['Anger', ['Annoyance', 'Anger', 'Rage']],
    ['Anticipation', ['Interest', 'Anticipation', 'Vigilance']]
  ];
  const DYAD = ['Love', 'Submission', 'Awe', 'Disapproval', 'Remorse', 'Contempt', 'Aggressiveness', 'Optimism']; // FAM[i] + FAM[i+1]
  const LEVEL = ['mild', 'core', 'intense'];
  // Opposite emotions share a brand colour; neighbours never do.
  const HUE = [[238, 168, 128], [127, 150, 144], [22, 67, 74], [179, 110, 72]];
  const MIX = [0.38, 0.68, 1];
  const MAXSEL = 3;
  const PROMPTS = [
    ['happened', 'What happened just before you noticed this?'],
    ['body', 'Where do you feel it in your body?'],
    ['need', 'What might this feeling be telling you, or asking for?'],
    ['help', 'What would help right now? Who could you share this with?']
  ];
  const blank = () => ({ sel: [], happened: '', body: '', need: '', help: '' });
  const key = (f, l) => f + '-' + l;
  const fill = (f, l) => { const c = HUE[f % 4], m = MIX[l]; return `rgb(${c.map(v => Math.round(v * m + 247 * (1 - m))).join(',')})`; };
  const dark = (f, l) => l === 2 && (f % 4 === 2 || f % 4 === 3) || (l === 1 && f % 4 === 2);

  const CSS = `
.card + .card{margin-top:14px}
.top{display:grid;gap:clamp(18px,3vw,32px);grid-template-columns:minmax(0,1fr)}
@media(min-width:900px){.top{grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);align-items:start}}
.wheel svg{display:block;width:100%;max-width:520px;height:auto;margin:0 auto;touch-action:manipulation}
.seg{cursor:pointer;transition:opacity .14s var(--ease)}
.seg:hover path{opacity:.85}
.seg:focus{outline:none}
.seg:focus-visible path{stroke:#16434A;stroke-width:3}
.wheelnote{font-size:13.5px;color:var(--stone8);text-align:center;margin:8px auto 0;max-width:none}
details{margin-top:14px;border-top:1px solid var(--line);padding-top:12px}
summary{cursor:pointer;font-weight:500;font-size:14.5px;min-height:32px;display:flex;align-items:center}
.fams{display:grid;gap:10px;margin-top:10px}
.fam{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.fam b{font-weight:500;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:var(--stone8);width:100%}
.picked h3{margin-bottom:12px}
.sel{display:grid;gap:8px}
.si{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:14px;background:var(--cloud05)}
.si .sw{flex:none;width:18px;height:18px;border-radius:50%}
.si .t{flex:1;min-width:0}
.si .t b{display:block;font:400 22px/1.15 'Cormorant Garamond',Georgia,serif}
.si .t small{font-size:13px;color:var(--stone8)}
.si button{all:unset;cursor:pointer;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;color:var(--stone8)}
.si button:hover{background:rgba(22,67,74,.08);color:var(--ivy)}
.si button:focus-visible{outline:2px solid var(--ivy)}
.si button svg{width:13px;height:13px;stroke:currentColor;stroke-width:2;fill:none;stroke-linecap:round}
.empty{font-size:15px;color:var(--stone8);font-style:italic;max-width:none;margin:0}
.insight{margin-top:14px;background:var(--ivy);color:var(--cloud);border-radius:16px;padding:14px 16px;font-size:15px;line-height:1.55}
.insight b{font-weight:500;color:var(--peachl)}
.limit{font-size:13.5px;color:var(--sandt);margin:10px 0 0;max-width:none;min-height:1.3em}
.tips{margin:16px 0 0;padding:0;list-style:none;display:grid;gap:6px;font-size:14px;color:var(--stone8)}
.tips li{display:flex;gap:8px}
.tips li::before{content:'';flex:none;width:6px;height:6px;border-radius:50%;background:var(--peach);margin-top:8px}
.grid2{display:grid;gap:14px;grid-template-columns:minmax(0,1fr)}
@media(min-width:760px){.grid2{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
.f label{display:block;font-weight:500;font-size:14.5px;margin:0 0 6px}
.f textarea{min-height:92px}
`;

  class ShiftEmotionWheel extends HTMLElement {
    constructor() { super(); this.root = this.attachShadow({ mode: 'closed' }); this.s = blank(); }
    connectedCallback() { SC.loadFonts(); this.render(); }

    wheelSVG(print) {
      const s = this.s, C = 250, R = [26, 104, 172, 236], font = 'Poppins,Arial,sans-serif';
      const pt = (r, a) => [C + r * Math.cos(a * Math.PI / 180), C + r * Math.sin(a * Math.PI / 180)];
      const sector = (r0, r1, a0, a1) => { const [x0, y0] = pt(r1, a0), [x1, y1] = pt(r1, a1), [x2, y2] = pt(r0, a1), [x3, y3] = pt(r0, a0); return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r1} ${r1} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}A${r0} ${r0} 0 0 0 ${x3.toFixed(1)} ${y3.toFixed(1)}Z`; };
      let out = '';
      FAM.forEach(([fam, words], f) => {
        const a = -90 + f * 45;
        // rings from outside in: mild (outer), core (middle), intense (inner)
        [[0, R[2], R[3]], [1, R[1], R[2]], [2, R[0], R[1]]].forEach(([lvl, r0, r1]) => {
          const k = key(f, lvl), on = s.sel.includes(k), word = words[lvl];
          const bg = on ? (f % 4 === 2 ? '#B36E48' : '#16434A') : fill(f, lvl);
          const fg = on || dark(f, lvl) ? '#E7E6E1' : '#16434A';
          const mr = (r0 + r1) / 2, [tx, ty] = pt(mr, a);
          let rot;
          if (lvl === 2) { rot = a; if (a > 90 && a < 270) rot += 180; } // inner ring: along the radius
          else { rot = a + 90; if (a > 0 && a < 180) rot -= 180; } // outer rings: along the arc
          const fs = lvl === 2 ? 11.5 : lvl === 1 ? 14 : 13;
          out += `<g class="seg" ${print ? '' : `role="button" tabindex="0" data-k="${k}" aria-pressed="${on}" aria-label="${word}, ${LEVEL[lvl]} ${fam.toLowerCase()}"`}><path d="${sector(r0, r1, a - 22.5, a + 22.5)}" fill="${bg}" stroke="#fff" stroke-width="2"/><text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" transform="rotate(${rot} ${tx.toFixed(1)} ${ty.toFixed(1)})" text-anchor="middle" dominant-baseline="central" font-family="${font}" font-size="${fs}" font-weight="${lvl === 1 || on ? 500 : 400}" fill="${fg}" pointer-events="none">${word}</text></g>`;
        });
      });
      return `<svg viewBox="0 0 500 500" ${print ? '' : 'role="group" aria-label="Wheel of emotions. Choose up to three."'} xmlns="http://www.w3.org/2000/svg"><circle cx="${C}" cy="${C}" r="${R[0] - 2}" fill="#E7E6E1"/>${out}</svg>`;
    }

    render() {
      const r = this.root, s = this.s;
      r.innerHTML = `<style>${SC.BASE_CSS}${CSS}</style>
<div class="wrap">
  ${SC.head('Wheel of <em>emotions</em>', 'Psychologist Robert Plutchik proposed eight core emotions: joy, trust, fear, surprise, sadness, disgust, anger and anticipation. Each comes in a milder and a more intense form. Naming what you feel, as precisely as you can, makes it easier to understand and to work with.', MARK)}
  <div class="card">
    <div class="top">
      <div class="wheel">
        <div id="wheel"></div>
        <p class="wheelnote">Outer ring is milder, centre is more intense. Tap up to ${MAXSEL}.</p>
        <details${window.matchMedia && matchMedia('(max-width: 600px)').matches ? ' open' : ''}><summary>Prefer a list?</summary><div class="fams">${FAM.map(([fam, words], f) => `<div class="fam" role="group" aria-label="${fam}"><b>${fam}</b>${words.map((w, l) => `<button type="button" class="chip" data-k="${key(f, l)}" aria-pressed="${s.sel.includes(key(f, l))}">${w}</button>`).join('')}</div>`).join('')}</div></details>
      </div>
      <div class="picked">
        <p class="label">Right now I feel</p><h3>Name it to <em>tame it</em></h3>
        <div id="sel" aria-live="polite"></div>
        <p class="limit" id="limit"></p>
        <div id="insight"></div>
        <ul class="tips">
          <li>Notice your emotions without judging them.</li>
          <li>Get curious and be patient with what comes up.</li>
          <li>Feeling more than one thing at once is normal.</li>
          <li>Talking about feelings, and showing them, helps.</li>
        </ul>
      </div>
    </div>
  </div>
  <div class="card">
    <p class="label">Reflect</p><h3>Get curious about the <em>feeling</em></h3>
    <div class="grid2" style="margin-top:14px">${PROMPTS.map(([k, l]) => `<div class="f"><label for="${k}">${l}</label><textarea id="${k}" data-t="${k}" autocomplete="off">${SC.esc(s[k])}</textarea></div>`).join('')}</div>
  </div>
  ${SC.foot('After Robert Plutchik’s wheel of emotions (1980). Adapted from the Shift Collab Wheel of Emotion handout.', `<div class="actions">
      <button class="btn" id="pdf" type="button">${SC.ICON.download}Save as PDF</button>
      <button class="btn quiet" id="reset" type="button">Start over</button>
    </div>${SC.toastEl(SC.PREVIEW)}`)}
</div>`;
      r.querySelectorAll('[data-t]').forEach(t => t.addEventListener('input', () => { s[t.dataset.t] = t.value; }));
      r.querySelectorAll('.chip[data-k]').forEach(b => b.addEventListener('click', () => this.toggle(b.dataset.k)));
      r.getElementById('pdf').addEventListener('click', () => this.savePDF());
      r.getElementById('reset').addEventListener('click', e => SC.confirmReset(e.currentTarget, 'Start over', () => { this.s = blank(); this.render(); }));
      this.update();
    }

    toggle(k, refocus) {
      const s = this.s, i = s.sel.indexOf(k), lim = this.root.getElementById('limit');
      if (i >= 0) s.sel.splice(i, 1);
      else if (s.sel.length >= MAXSEL) { lim.textContent = `That's ${MAXSEL}. Remove one to choose another.`; return; }
      else s.sel.push(k);
      lim.textContent = '';
      this.update();
      if (refocus) { const g = this.root.querySelector(`#wheel [data-k="${k}"]`); if (g) g.focus(); }
    }

    update() {
      const r = this.root, s = this.s;
      r.getElementById('wheel').innerHTML = this.wheelSVG();
      r.querySelectorAll('#wheel .seg').forEach(g => {
        g.addEventListener('click', () => this.toggle(g.dataset.k, true));
        g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.toggle(g.dataset.k, true); } });
      });
      r.querySelectorAll('.chip[data-k]').forEach(b => b.setAttribute('aria-pressed', s.sel.includes(b.dataset.k)));
      const parse = k => k.split('-').map(Number);
      r.getElementById('sel').innerHTML = s.sel.length ? `<div class="sel">${s.sel.map(k => { const [f, l] = parse(k); return `<div class="si"><span class="sw" style="background:${fill(f, l)}"></span><span class="t"><b>${FAM[f][1][l]}</b><small>${l === 1 ? 'Core emotion' : (l === 0 ? 'A milder form of ' : 'A more intense form of ') + FAM[f][0].toLowerCase()}</small></span><button type="button" data-un="${k}" aria-label="Remove ${FAM[f][1][l]}"><svg viewBox="0 0 13 13"><path d="M2 2l9 9M11 2l-9 9"/></svg></button></div>`; }).join('')}</div>` : '<p class="empty">Tap the wheel to choose what you’re feeling.</p>';
      r.querySelectorAll('[data-un]').forEach(b => b.addEventListener('click', () => this.toggle(b.dataset.un)));
      r.getElementById('insight').innerHTML = this.insight().map(t => `<div class="insight">${t}</div>`).join('');
    }

    insight() {
      const fams = [...new Set(this.s.sel.map(k => +k.split('-')[0]))], out = [];
      for (let i = 0; i < fams.length; i++) for (let j = i + 1; j < fams.length; j++) {
        const a = fams[i], b = fams[j], d = (b - a + 8) % 8;
        if (d === 1 || d === 7) { const lo = d === 1 ? a : b; out.push(`<b>${FAM[lo][0]} + ${FAM[(lo + 1) % 8][0]}</b> together can feel like <b>${DYAD[lo].toLowerCase()}</b>.`); }
        if (d === 4) out.push(`<b>${FAM[a][0]}</b> and <b>${FAM[b][0].toLowerCase()}</b> sit opposite each other on the wheel. Feeling both at once is common, especially during change.`);
      }
      return out;
    }

    toast(m) { const t = this.root.getElementById('toast'); if (t) t.textContent = m; }

    savePDF() {
      if (SC.inFrame) this.toast(SC.PREVIEW);
      const s = this.s, sel = s.sel.map(k => { const [f, l] = k.split('-').map(Number); return l === 1 ? FAM[f][1][l] : `${FAM[f][1][l]} <span style="color:#5C6C6A">(${LEVEL[l]} ${FAM[f][0].toLowerCase()})</span>`; });
      SC.printSheet(SC.sheet('Wheel of Emotions', `
<div class="fig" style="width:42%;margin:0 auto 6px">${this.wheelSVG(true)}</div>
<p class="lbl">Right now I feel</p><div class="box">${sel.join('<br>') || '&nbsp;'}</div>
${this.insight().length ? `<p style="font-size:10pt">${this.insight().join(' ')}</p>` : ''}
${PROMPTS.map(([k, l]) => `<p class="lbl">${l}</p><div class="box" style="min-height:34px">${SC.nl(s[k]) || '&nbsp;'}</div>`).join('')}`, 'After Robert Plutchik’s wheel of emotions. Adapted from the Shift Collab Wheel of Emotion handout'));
    }
  }
  customElements.define('shift-emotion-wheel', ShiftEmotionWheel);
})();

})();

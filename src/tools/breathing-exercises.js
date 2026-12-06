/* breathing-exercises: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC) { console.error('Shift tools: kit.js must load before breathing-exercises.js'); return; }
  SC.tags['breathing-exercises'] = 'shift-breathing';
/* <shift-breathing> Breathing exercises pacer, Tools by Shift Collab */
(() => {
  if (customElements.get('shift-breathing')) return;
  const MARK = '__MARK__';
  // Each phase: [kind, seconds, cue]. kind drives the picture: in = grow, out = shrink, hold = stay.
  const TECH = [
    { k: 'box', name: 'Box breathing', sub: '4 in · 4 hold · 4 out · 4 hold', rounds: 4, min: 2, max: 10,
      when: 'Steadies you before something stressful, like a hard conversation or a presentation.',
      phases: [['in', 4, 'Breathe in'], ['hold', 4, 'Hold'], ['out', 4, 'Breathe out'], ['hold', 4, 'Hold']],
      steps: ['Breathe in for 4 seconds.', 'Hold for 4 seconds.', 'Breathe out for 4 seconds.', 'Hold for 4 seconds, then repeat.'] },
    { k: '478', name: '4-7-8 breathing', sub: '4 in · 7 hold · 8 out', rounds: 4, min: 3, max: 5,
      when: 'Helps you wind down, for example before sleep. Start with 3 to 5 rounds.',
      phases: [['in', 4, 'Breathe in through your nose'], ['hold', 7, 'Hold'], ['out', 8, 'Breathe out slowly through your mouth']],
      steps: ['Breathe in for 4 seconds.', 'Hold for 7 seconds.', 'Breathe out for 8 seconds.', 'Repeat 3 to 5 times.'] },
    { k: 'alt', name: 'Alternate nostril breathing', sub: 'In one side · out the other', rounds: 5, min: 3, max: 10,
      when: 'A calming, focusing breath. Use your thumb and index finger to switch sides.',
      phases: [['in', 4, 'Cover your left nostril. Breathe in through the right'], ['out', 4, 'Switch sides. Breathe out through the left'], ['in', 4, 'Breathe in through the left'], ['out', 4, 'Switch sides. Breathe out through the right']],
      steps: ['Cover your left nostril.', 'Breathe in through your right nostril.', 'Switch, and breathe out through your left nostril.', 'Breathe in through the left, switch, and breathe out through the right. Repeat 5 to 10 times.'] }
  ];
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  const CSS = `
.picker{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}
.stage{display:grid;gap:clamp(18px,3vw,32px);grid-template-columns:minmax(0,1fr)}
@media(min-width:820px){.stage{grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);align-items:center}}
.pace{position:relative;aspect-ratio:1;max-width:420px;width:100%;margin:0 auto}
.pace svg{position:absolute;inset:0;width:100%;height:100%}
.center{position:absolute;inset:0;display:grid;place-content:center;text-align:center;padding:22%;pointer-events:none}
.cue{font:300 clamp(22px,3.2vw,30px)/1.15 'Cormorant Garamond',Georgia,serif;color:var(--ivy);text-wrap:balance}
.count{font:300 clamp(44px,7vw,64px)/1 'Cormorant Garamond',Georgia,serif;color:var(--ivy);margin-top:6px;font-variant-numeric:lining-nums tabular-nums;min-height:1em}
.round{font-size:13.5px;color:var(--stone8);margin-top:6px}
.side h3{margin-bottom:6px}
.side .when{color:var(--stone8);font-size:15px;margin:6px 0 14px}
ol.steps{margin:0 0 16px;padding-left:20px;display:grid;gap:6px;font-size:15px}
.rounds{display:flex;align-items:center;gap:10px;margin:0 0 16px}
.rounds b{font-weight:500;font-size:14px;margin-right:4px}
.step{all:unset;box-sizing:border-box;cursor:pointer;width:40px;height:40px;border-radius:50%;border:1px solid var(--line2);display:grid;place-items:center;font:500 18px 'Poppins',Arial,sans-serif;color:var(--ivy);background:#fff}
.step:hover{background:var(--cloudl)}.step:disabled{opacity:.4;cursor:default}
.step:focus-visible{outline:2px solid var(--ivy);outline-offset:2px}
.rounds .numeral{min-width:28px;text-align:center}
.safety{font-size:13.5px;color:var(--sand);margin-top:12px;max-width:none}
.done{font:300 22px/1.3 'Cormorant Garamond',Georgia,serif;color:var(--ivy)}
`;

  class ShiftBreathing extends HTMLElement {
    constructor() { super(); this.root = this.attachShadow({ mode: 'closed' }); this.ti = 0; this.rounds = TECH[0].rounds; this.state = 'idle'; }
    connectedCallback() { SC.loadFonts(); this.render(); }
    disconnectedCallback() { this.stop(); }
    get t() { return TECH[this.ti]; }

    render() {
      const r = this.root, t = this.t;
      r.innerHTML = `<style>${SC.BASE_CSS}${CSS}</style>
<div class="wrap">
  ${SC.head('Breathing <em>exercises</em>', 'A few slow breaths can calm your body and clear your head. Pick a technique, press start, and follow the shape. Breathe gently, and stop any time.', MARK)}
  <div class="picker" role="radiogroup" aria-label="Breathing technique">${TECH.map((x, i) => `<button type="button" class="chip" role="radio" data-t="${i}" aria-checked="${i === this.ti}" aria-pressed="${i === this.ti}">${i === this.ti ? SC.ICON.check : ''}${x.name}</button>`).join('')}</div>
  <div class="card stage">
    <div class="pace">
      <svg id="svg" viewBox="0 0 200 200" aria-hidden="true"></svg>
      <div class="center" aria-live="polite"><div class="cue" id="cue">Ready when you are</div><div class="count numeral" id="count"></div><div class="round" id="round">${this.rounds} rounds · about ${this.minutes()}</div></div>
    </div>
    <div class="side">
      <p class="label">${t.sub}</p>
      <h3>${t.name.replace(/ breathing$/, '')} <em>breathing</em></h3>
      <p class="when">${t.when}</p>
      <ol class="steps">${t.steps.map(s => `<li>${s}</li>`).join('')}</ol>
      <div class="rounds"><b id="rl">Rounds</b><button type="button" class="step" id="minus" aria-label="Fewer rounds" ${this.rounds <= t.min ? 'disabled' : ''}>−</button><span class="numeral" id="rn" aria-labelledby="rl">${this.rounds}</span><button type="button" class="step" id="plus" aria-label="More rounds" ${this.rounds >= t.max ? 'disabled' : ''}>+</button></div>
      <div class="actions"><button class="btn" id="go" type="button">Start</button><button class="btn quiet" id="stopb" type="button" hidden>Stop</button></div>
      <p class="safety">If you feel dizzy or light-headed, stop and breathe normally.</p>
    </div>
  </div>
  ${SC.foot('Based on the Basic Breathing Techniques guide by Shift Collab. Bellows breathing is left out here because it is best learned with a therapist.', `<div class="actions">
      <button class="btn ghost" id="pdf" type="button">${SC.ICON.download}Save the guide as PDF</button>
    </div>${SC.toastEl(SC.PREVIEW)}`)}
</div>`;
      this.bind(); this.paint(0, 0);
    }

    minutes() { const s = this.t.phases.reduce((a, p) => a + p[1], 0) * this.rounds; return s < 60 ? `${s} seconds` : `${Math.round(s / 60 * 2) / 2} min`.replace('.5', '½'); }

    bind() {
      const r = this.root;
      r.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { this.stop(); this.ti = +b.dataset.t; this.rounds = this.t.rounds; this.render(); r.querySelector(`[data-t="${this.ti}"]`).focus(); }));
      const setR = d => { this.rounds = Math.max(this.t.min, Math.min(this.t.max, this.rounds + d)); r.getElementById('rn').textContent = this.rounds; r.getElementById('minus').disabled = this.rounds <= this.t.min; r.getElementById('plus').disabled = this.rounds >= this.t.max; if (this.state === 'idle') r.getElementById('round').textContent = `${this.rounds} rounds · about ${this.minutes()}`; };
      r.getElementById('minus').addEventListener('click', () => setR(-1));
      r.getElementById('plus').addEventListener('click', () => setR(1));
      r.getElementById('go').addEventListener('click', () => this.state === 'run' ? this.pause() : this.start());
      r.getElementById('stopb').addEventListener('click', () => { this.stop(); this.idleText(); });
      r.getElementById('pdf').addEventListener('click', () => this.savePDF());
    }

    // Timeline: total elapsed ms → round, phase, progress within phase.
    at(ms) {
      const ph = this.t.phases, cyc = ph.reduce((a, p) => a + p[1], 0) * 1000;
      const round = Math.floor(ms / cyc); let rem = ms % cyc, i = 0;
      while (rem >= ph[i][1] * 1000) { rem -= ph[i][1] * 1000; i++; }
      return { round, i, p: rem / (ph[i][1] * 1000), left: Math.ceil(ph[i][1] - rem / 1000) };
    }

    start() {
      if (this.state === 'idle' || this.state === 'done') this.elapsed = 0;
      this.state = 'run'; this.t0 = performance.now() - this.elapsed; this.last = -1;
      const go = this.root.getElementById('go'); go.textContent = 'Pause';
      this.root.getElementById('stopb').hidden = false;
      const pace = this.root.querySelector('.pace'), rc = pace.getBoundingClientRect();
      if (rc.top < 0 || rc.bottom > innerHeight) pace.scrollIntoView({ block: 'center', behavior: reduce() ? 'auto' : 'smooth' });
      const tick = now => {
        if (this.state !== 'run') return;
        this.elapsed = now - this.t0;
        const total = this.t.phases.reduce((a, p) => a + p[1], 0) * 1000 * this.rounds;
        if (this.elapsed >= total) return this.finish();
        const a = this.at(this.elapsed);
        this.paint(a.i, a.p);
        const key = a.round * 10 + a.i;
        if (key !== this.last) { this.last = key; this.root.getElementById('cue').textContent = this.t.phases[a.i][2]; this.root.getElementById('round').textContent = `Round ${a.round + 1} of ${this.rounds}`; }
        this.root.getElementById('count').textContent = a.left;
        this.raf = requestAnimationFrame(tick);
      };
      this.raf = requestAnimationFrame(tick);
    }
    pause() { this.state = 'paused'; cancelAnimationFrame(this.raf); this.root.getElementById('go').textContent = 'Resume'; this.root.getElementById('cue').textContent = 'Paused'; }
    stop() { cancelAnimationFrame(this.raf); this.state = 'idle'; this.elapsed = 0; const r = this.root; if (r.getElementById('go')) { r.getElementById('go').textContent = 'Start'; r.getElementById('stopb').hidden = true; this.paint(0, 0); } }
    idleText() { const r = this.root; r.getElementById('cue').textContent = 'Ready when you are'; r.getElementById('count').textContent = ''; r.getElementById('round').textContent = `${this.rounds} rounds · about ${this.minutes()}`; }
    finish() {
      cancelAnimationFrame(this.raf); this.state = 'done';
      const r = this.root; this.paint(this.t.phases.length - 1, 1);
      r.getElementById('cue').innerHTML = `<span class="done">All done</span>`; r.getElementById('count').textContent = '';
      r.getElementById('round').textContent = `${this.rounds} rounds of ${this.t.name.toLowerCase()}. Notice how you feel.`;
      r.getElementById('go').textContent = 'Go again'; r.getElementById('stopb').hidden = true;
    }

    // Draw the pacing shape. Box: a dot travels the square, one side per phase. Others: a circle grows, holds, shrinks.
    paint(i, p) {
      const svg = this.root.getElementById('svg'); if (!svg) return;
      const t = this.t, still = reduce(), kind = t.phases[i][0];
      if (t.k === 'box') {
        const s = 150, o = 25, pts = [[o, o + s], [o, o], [o + s, o], [o + s, o + s]];
        const a = pts[i], b = pts[(i + 1) % 4], q = still ? 0 : p, x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q;
        const side = (k) => { const A = pts[k], B = pts[(k + 1) % 4]; return `<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${k === i && this.state !== 'idle' ? '#EEA880' : '#C3CDCB'}" stroke-width="${k === i && this.state !== 'idle' ? 5 : 3}" stroke-linecap="round"/>`; };
        svg.innerHTML = `<rect x="${o}" y="${o}" width="${s}" height="${s}" rx="6" fill="#F9F8F6"/>${[0, 1, 2, 3].map(side).join('')}<circle cx="${x}" cy="${y}" r="9" fill="#16434A"/><circle cx="${x}" cy="${y}" r="15" fill="#16434A" fill-opacity=".15"/>`;
      } else {
        let k = 0.55;
        if (this.state !== 'idle') { const e = still ? 1 : 0.5 - Math.cos(Math.PI * p) / 2; k = kind === 'in' ? 0.55 + 0.45 * e : kind === 'out' ? 1 - 0.45 * e : (i > 0 && t.phases[i - 1][0] === 'out' ? 0.55 : 1); }
        const R = 92 * k;
        svg.innerHTML = `<circle cx="100" cy="100" r="92" fill="none" stroke="#C3CDCB" stroke-width="1.5" stroke-dasharray="3 5"/><circle cx="100" cy="100" r="${R.toFixed(2)}" fill="#F5CEB7" fill-opacity=".55"/><circle cx="100" cy="100" r="${(R * 0.78).toFixed(2)}" fill="#F9F8F6"/>`;
      }
    }

    toast(m) { const e = this.root.getElementById('toast'); if (e) e.textContent = m; }

    savePDF() {
      if (SC.inFrame) this.toast('Saving works once this is embedded on shiftcollab.com. In this preview it is switched off.');
      SC.printSheet(SC.sheet('Breathing Techniques', TECH.map(x => `<h2>${x.name}</h2><p class="lbl">${x.sub}</p><div class="box"><p style="margin:0 0 6px">${x.when}</p><ol style="margin:0;padding-left:18px">${x.steps.map(s => `<li>${s}</li>`).join('')}</ol></div>`).join('') +
        `<p style="margin-top:12px">Breathe gently. If you feel dizzy or light-headed, stop and breathe normally. You can practise these any time at shiftcollab.com.</p>`, 'Based on the Basic Breathing Techniques guide by Shift Collab'));
    }
  }
  customElements.define('shift-breathing', ShiftBreathing);
})();

})();

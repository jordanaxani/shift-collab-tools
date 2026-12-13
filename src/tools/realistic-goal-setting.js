/* realistic-goal-setting: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC) { console.error('Shift tools: kit.js must load before realistic-goal-setting.js'); return; }
  SC.tags['realistic-goal-setting'] = 'shift-goal-setting';
/* <shift-goal-setting> Realistic Goal Setting, Tools by Shift Collab */
(() => {
  if (customElements.get('shift-goal-setting')) return;
  const MARK = '__MARK__';
  const HARD = 'What feels hard or needs attention';
  const AREAS = [
    ['family', 'Family', HARD],
    ['friends', 'Friendships & community', HARD],
    ['work', 'Work, school & purpose', HARD],
    ['mental', 'Mental & emotional health', 'What feels heavy, confusing or draining'],
    ['physical', 'Physical health & energy', HARD],
    ['fun', 'Fun, rest & joy', 'What feels missing or squeezed out'],
    ['other', 'Something else', HARD]
  ];
  const CAP = [
    ['empty', 'Running on empty', 'Protect what you have. One small goal, or none, is a real plan.'],
    ['low', 'A little', 'Keep it small. Pick one or two goals and give them lots of room.'],
    ['steady', 'Steady', 'You have some room. Two or three goals is a fair stretch.'],
    ['plenty', 'Plenty', 'You have space to grow. Still worth choosing a few over many.']
  ];
  const REFLECT = [
    ['r1', 'What feels most important for my therapist to understand about where I’m at right now?'],
    ['r2', 'What do I want support, clarity, or guidance with this year, or right now?']
  ];
  const MAXF = 3;
  const blank = () => ({ cap: '', limits: '', progress: '', area: 'family', otherName: '', a: {}, focus: [], r1: '', r2: '' });
  const cell = (s, k) => (s.a[k] ||= { good: '', hard: '', goals: '' });
  const filled = c => c && (c.good.trim() || c.hard.trim() || c.goals.trim());
  const areaName = (s, k) => k === 'other' ? (s.otherName.trim() || 'Something else') : AREAS.find(a => a[0] === k)[1];

  const CSS = `
.chip[aria-checked=true]{background:var(--ivy);border-color:var(--ivy);color:var(--cloud)}
.card + .card{margin-top:14px}
.card h3{margin-bottom:6px}
.sub{color:var(--stone8);font-size:15px;margin:0 0 16px}
.caphint{font-size:14px;color:var(--sandt);margin:10px 0 0;max-width:none;min-height:1.4em}
.two{display:grid;gap:14px;grid-template-columns:minmax(0,1fr);margin-top:18px}
@media(min-width:760px){.two{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
.f label{display:block;font-weight:500;font-size:14.5px;margin:0 0 6px}
.f textarea{min-height:96px}
.areas{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px}
.areas .chip .tick{width:8px;height:8px;border-radius:50%;background:var(--peach);flex:none}
.areas .chip[aria-selected=true]{background:var(--ivy);border-color:var(--ivy);color:var(--cloud)}
.areas .chip[aria-selected=true] .tick{background:var(--peachl)}
.panel{background:var(--cloud05);border-radius:18px;padding:clamp(16px,2.6vw,24px)}
.ptop{display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap;margin-bottom:14px}
.ptop h4{font:300 clamp(22px,2.8vw,28px)/1.2 'Cormorant Garamond',Georgia,serif;margin:0;color:var(--ivy)}
.count{font-size:13px;color:var(--stone8)}
.three{display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}
@media(min-width:880px){.three{grid-template-columns:repeat(3,minmax(0,1fr))}}
.three textarea{min-height:130px}
.three .f:nth-child(3) textarea{border-color:var(--peach)}
.othername{margin-bottom:12px}
.pnav{display:flex;justify-content:space-between;gap:10px;margin-top:14px}
.goals{display:grid;gap:8px}
.g{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:flex-start;gap:12px;padding:12px 14px;border-radius:14px;border:1px solid var(--line2);background:#fff;font:300 15.5px/1.5 'Poppins',Arial,sans-serif;color:var(--ivy)}
.g:hover{background:var(--cloudl)}
.g small{display:block;font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--stone8);margin-bottom:2px}
.g .star{flex:none;width:26px;height:26px;border-radius:50%;border:1.5px solid var(--line2);display:grid;place-items:center;margin-top:1px}
.g .star svg{width:14px;height:14px;stroke:currentColor;stroke-width:2.4;fill:none;stroke-linecap:round;stroke-linejoin:round;opacity:0}
.g[aria-pressed=true]{background:var(--ivy);border-color:var(--ivy);color:var(--cloud)}
.g[aria-pressed=true] small{color:var(--peachl)}
.g[aria-pressed=true] .star{background:var(--peachl);border-color:var(--peachl);color:var(--ivy)}
.g[aria-pressed=true] .star svg{opacity:1}
.g[aria-disabled=true]{opacity:.5;cursor:default}
.g:focus-visible{outline:2px solid var(--ivy);outline-offset:3px}
.empty{font-size:15px;color:var(--stone8);font-style:italic;max-width:none}
.fnote{font-size:14px;color:var(--sandt);margin:12px 0 0;max-width:none}
`;

  class ShiftGoalSetting extends HTMLElement {
    constructor() { super(); this.root = this.attachShadow({ mode: 'closed' }); this.s = blank(); }
    connectedCallback() { SC.loadFonts(); this.render(); }

    goals() {
      const out = [];
      AREAS.forEach(([k]) => { const c = this.s.a[k]; if (!c) return; c.goals.split('\n').map(x => x.replace(/^[\s\-•*·]+/, '').trim()).filter(Boolean).forEach(t => out.push({ k, t, id: k + '|' + t.toLowerCase() })); });
      return out;
    }

    render() {
      const r = this.root, s = this.s;
      r.innerHTML = `<style>${SC.BASE_CSS}${CSS}</style>
<div class="wrap">
  ${SC.head('Realistic goal <em>setting</em>', "Goals live inside your current season of life, not who you were years ago or a future you with more time, energy or support. Start with what's true right now, then look at each part of your life and choose a few goals that work with your reality. Bring curiosity, not pressure.", MARK)}
  <div class="card">
    <p class="label">1 · Your season</p><h3>How much capacity do you <em>actually</em> have?</h3>
    <p class="sub">Think about the next few months, not your best week.</p>
    <div class="chips" role="radiogroup" aria-label="Your capacity right now">${CAP.map(([k, n]) => `<button type="button" class="chip" role="radio" data-cap="${k}" aria-checked="${s.cap === k}">${n}</button>`).join('')}</div>
    <p class="caphint" id="caphint" aria-live="polite"></p>
    <div class="two">
      <div class="f"><label for="limits">What limits are facts, not personal failures?</label><textarea id="limits" data-t="limits" autocomplete="off" placeholder="e.g. A newborn at home. Caring for a parent. Working nights.">${SC.esc(s.limits)}</textarea></div>
      <div class="f"><label for="progress">What would progress look like if it worked with your reality?</label><textarea id="progress" data-t="progress" autocomplete="off" placeholder="e.g. Feeling a bit more rested by spring.">${SC.esc(s.progress)}</textarea></div>
    </div>
  </div>
  <div class="card">
    <p class="label">2 · Look at each part of your life</p><h3>What's working, what's hard, what to <em>explore</em></h3>
    <p class="sub">Skip any area that doesn't apply. A few words is enough. Put each goal on its own line.</p>
    <div class="areas" role="tablist" aria-label="Life areas" id="areas"></div>
    <div class="panel" role="tabpanel" id="panel"></div>
  </div>
  <div class="card">
    <p class="label">3 · Choose your focus</p><h3>Pick up to ${MAXF} goals for <em>this season</em></h3>
    <p class="sub">Everything else can wait. Choosing a few is part of being realistic.</p>
    <div class="goals" id="goals"></div>
    <p class="fnote" id="fnote" aria-live="polite"></p>
  </div>
  <div class="card">
    <p class="label">4 · Reflections to bring to your therapist</p>
    ${REFLECT.map(([k, l]) => `<div class="f" style="margin-top:12px"><label for="${k}">${l}</label><textarea id="${k}" data-t="${k}" autocomplete="off" placeholder="Write as much or as little as you like.">${SC.esc(s[k])}</textarea></div>`).join('')}
  </div>
  ${SC.foot('Adapted from the Shift Collab Realistic Goal Setting worksheet. Bring it to your next therapy session.', `<div class="actions">
      <button class="btn" id="pdf" type="button">${SC.ICON.download}Save as PDF</button>
      <button class="btn quiet" id="reset" type="button">Start over</button>
    </div>${SC.toastEl(SC.PREVIEW)}`)}
</div>`;
      this.bind(); this.drawAreas(); this.drawPanel(); this.drawGoals(); this.capHint();
    }

    capHint() { const c = CAP.find(x => x[0] === this.s.cap); this.root.getElementById('caphint').textContent = c ? c[2] : ''; }

    drawAreas() {
      const s = this.s;
      this.root.getElementById('areas').innerHTML = AREAS.map(([k]) => `<button type="button" class="chip" role="tab" id="tab-${k}" aria-controls="panel" data-area="${k}" aria-selected="${s.area === k}" tabindex="${s.area === k ? 0 : -1}">${filled(s.a[k]) ? '<span class="tick" aria-hidden="true"></span>' : ''}${SC.esc(areaName(s, k))}${filled(s.a[k]) ? '<span class="sr" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)"> (started)</span>' : ''}</button>`).join('');
      this.root.querySelectorAll('[data-area]').forEach(b => {
        b.addEventListener('click', () => this.go(b.dataset.area));
        b.addEventListener('keydown', e => {
          const i = AREAS.findIndex(a => a[0] === s.area);
          if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); this.go(AREAS[(i + (e.key === 'ArrowRight' ? 1 : AREAS.length - 1)) % AREAS.length][0], true); }
        });
      });
    }

    go(k, focusTab) {
      this.s.area = k; this.drawAreas(); this.drawPanel();
      if (focusTab) this.root.getElementById('tab-' + k).focus();
    }

    drawPanel() {
      const r = this.root, s = this.s, k = s.area, def = AREAS.find(a => a[0] === k), c = cell(s, k), i = AREAS.indexOf(def);
      const done = AREAS.filter(([x]) => filled(s.a[x])).length;
      r.getElementById('panel').setAttribute('aria-labelledby', 'tab-' + k);
      r.getElementById('panel').innerHTML = `
      <div class="ptop"><h4 id="ptitle">${SC.esc(areaName(s, k))}</h4><span class="count" id="count">${done} of ${AREAS.length} areas started</span></div>
      ${k === 'other' ? `<div class="f othername"><label for="oname">Name this area</label><input type="text" id="oname" maxlength="40" autocomplete="off" placeholder="e.g. Money, faith, creativity, a move" value="${SC.esc(s.otherName)}"></div>` : ''}
      <div class="three">
        <div class="f"><label for="good">What's going well</label><textarea id="good" data-c="good" autocomplete="off">${SC.esc(c.good)}</textarea></div>
        <div class="f"><label for="hard">${def[2]}</label><textarea id="hard" data-c="hard" autocomplete="off">${SC.esc(c.hard)}</textarea></div>
        <div class="f"><label for="goalsin">Goals to explore</label><textarea id="goalsin" data-c="goals" autocomplete="off" placeholder="One per line">${SC.esc(c.goals)}</textarea></div>
      </div>
      <div class="pnav">
        <button class="btn quiet" type="button" id="prev" ${i === 0 ? 'disabled style="visibility:hidden"' : ''}>← ${SC.esc(i ? areaName(s, AREAS[i - 1][0]) : '')}</button>
        <button class="btn ghost" type="button" id="next" ${i === AREAS.length - 1 ? 'disabled style="visibility:hidden"' : ''}>${SC.esc(i < AREAS.length - 1 ? areaName(s, AREAS[i + 1][0]) : '')} →</button>
      </div>`;
      r.querySelectorAll('[data-c]').forEach(t => t.addEventListener('input', () => {
        const was = !!filled(c); c[t.dataset.c] = t.value;
        if (was !== !!filled(c)) { this.drawAreas(); r.getElementById('count').textContent = `${AREAS.filter(([x]) => filled(s.a[x])).length} of ${AREAS.length} areas started`; }
        if (t.dataset.c === 'goals') this.drawGoals();
      }));
      const on = r.getElementById('oname');
      if (on) on.addEventListener('input', () => { s.otherName = on.value; r.getElementById('ptitle').textContent = areaName(s, 'other'); this.drawAreas(); this.drawGoals(); });
      r.getElementById('prev').addEventListener('click', () => { this.go(AREAS[i - 1][0]); r.getElementById('panel').scrollIntoView({ block: 'nearest' }); });
      r.getElementById('next').addEventListener('click', () => { this.go(AREAS[i + 1][0]); r.getElementById('panel').scrollIntoView({ block: 'nearest' }); });
    }

    drawGoals() {
      const r = this.root, s = this.s, list = this.goals(), ids = new Set(list.map(g => g.id));
      s.focus = s.focus.filter(id => ids.has(id));
      const full = s.focus.length >= MAXF;
      r.getElementById('goals').innerHTML = list.length ? list.map(g => {
        const on = s.focus.includes(g.id);
        return `<button type="button" class="g" data-g="${SC.esc(g.id)}" aria-pressed="${on}" ${!on && full ? 'aria-disabled="true"' : ''}><span class="star" aria-hidden="true">${SC.ICON.check}</span><span><small>${SC.esc(areaName(s, g.k))}</small>${SC.esc(g.t)}</span></button>`;
      }).join('') : '<p class="empty">Goals you write in step 2 show up here.</p>';
      r.querySelectorAll('[data-g]').forEach(b => b.addEventListener('click', () => {
        const id = b.dataset.g, at = s.focus.indexOf(id);
        if (at >= 0) s.focus.splice(at, 1); else if (s.focus.length < MAXF) s.focus.push(id); else return;
        this.drawGoals(); const nb = [...r.querySelectorAll('[data-g]')].find(x => x.dataset.g === id); if (nb) nb.focus();
      }));
      const n = s.focus.length;
      let note = '';
      if (n >= MAXF) note = `That's ${MAXF}. Unselect one to choose a different goal.`;
      else if ((s.cap === 'empty' || s.cap === 'low') && n >= 2) note = 'Your capacity is low right now. You might keep it to one.';
      r.getElementById('fnote').textContent = note;
    }

    bind() {
      const r = this.root, s = this.s;
      r.querySelectorAll('[data-cap]').forEach(b => b.addEventListener('click', () => {
        s.cap = s.cap === b.dataset.cap ? '' : b.dataset.cap;
        r.querySelectorAll('[data-cap]').forEach(x => x.setAttribute('aria-checked', x.dataset.cap === s.cap));
        this.capHint(); this.drawGoals();
      }));
      r.querySelectorAll('[data-t]').forEach(t => t.addEventListener('input', () => { s[t.dataset.t] = t.value; }));
      r.getElementById('pdf').addEventListener('click', () => this.savePDF());
      r.getElementById('reset').addEventListener('click', e => SC.confirmReset(e.currentTarget, 'Start over', () => { this.s = blank(); this.render(); }));
    }

    toast(m) { const t = this.root.getElementById('toast'); if (t) t.textContent = m; }

    savePDF() {
      if (SC.inFrame) this.toast(SC.PREVIEW);
      const s = this.s, cap = CAP.find(x => x[0] === s.cap), gl = this.goals();
      const focus = s.focus.map(id => gl.find(g => g.id === id)).filter(Boolean);
      const rows = AREAS.filter(([k]) => filled(s.a[k]));
      SC.printSheet(SC.sheet('Realistic Goal Setting', `
<p class="lbl">My capacity this season</p><div class="box">${cap ? cap[1] : '&nbsp;'}</div>
<p class="lbl">Limits that are facts, not failures</p><div class="box">${SC.nl(s.limits) || '&nbsp;'}</div>
<p class="lbl">What progress could look like</p><div class="box">${SC.nl(s.progress) || '&nbsp;'}</div>
<p class="lbl">My focus for this season</p><div class="box">${focus.length ? focus.map((g, i) => `${i + 1}. ${SC.esc(g.t)} <span style="color:#5C6C6A">(${SC.esc(areaName(s, g.k))})</span>`).join('<br>') : '&nbsp;'}</div>
<table><thead><tr><th style="width:22%">Area</th><th>Going well</th><th>Hard or needs attention</th><th>Goals to explore</th></tr></thead><tbody>
${rows.length ? rows.map(([k]) => { const c = s.a[k]; return `<tr style="vertical-align:top"><td><b style="font-weight:500">${SC.esc(areaName(s, k))}</b></td><td>${SC.nl(c.good)}</td><td>${SC.nl(c.hard)}</td><td>${SC.nl(c.goals)}</td></tr>`; }).join('') : '<tr><td colspan="4">&nbsp;</td></tr>'}
</tbody></table>
${REFLECT.map(([k, l]) => `<p class="lbl">${l}</p><div class="box" style="min-height:60px">${SC.nl(s[k]) || '&nbsp;'}</div>`).join('')}`, 'Adapted from the Shift Collab Realistic Goal Setting worksheet'));
    }
  }
  customElements.define('shift-goal-setting', ShiftGoalSetting);
})();

})();

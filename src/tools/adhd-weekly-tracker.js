/* adhd-weekly-tracker: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC) { console.error('Shift tools: kit.js must load before adhd-weekly-tracker.js'); return; }
  SC.tags['adhd-weekly-tracker'] = 'shift-week-tracker';
/* <shift-week-tracker> ADHD Weekly Time Management and Task Tracker, Tools by Shift Collab */
(() => {
  if (customElements.get('shift-week-tracker')) return;
  const MARK = '__MARK__';
  const TOOL = 'shift-adhd-weekly-tracker';
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const CATS = [['work', 'Work'], ['personal', 'Personal'], ['admin', 'Admin'], ['health', 'Health'], ['social', 'Social']];
  const SHADE = { work: '#16434A', personal: '#EEA880', admin: '#B36E48', health: '#7F9690', social: '#F5CEB7' };
  const MAXT = 12;
  const id = () => Math.random().toString(36).slice(2, 8);
  const todayIdx = () => (new Date().getDay() + 6) % 7;
  const blank = () => ({ day: todayIdx(), cat: 'work', days: DAYS.map(() => []) });

  const CSS = `
.chip[aria-checked=true]{background:var(--ivy);border-color:var(--ivy);color:var(--cloud)}
.card + .card{margin-top:14px}
.card h3{margin-bottom:6px}
.sub{color:var(--stone8);font-size:15px;margin:0 0 16px}
.tabs{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;margin-bottom:16px;scrollbar-width:thin}
.tab{all:unset;box-sizing:border-box;cursor:pointer;flex:none;min-width:64px;padding:8px 12px;border-radius:14px;border:1px solid var(--line2);background:#fff;text-align:center;font:400 14px/1.2 'Poppins',Arial,sans-serif;color:var(--ivy)}
.tab small{display:block;font-size:11.5px;color:var(--stone8);margin-top:2px}
.tab:hover{background:var(--cloudl)}
.tab[aria-selected=true]{background:var(--ivy);border-color:var(--ivy);color:var(--cloud)}
.tab[aria-selected=true] small{color:var(--peachl)}
.tab.today{box-shadow:inset 0 -3px 0 var(--peach)}
.tab:focus-visible{outline:2px solid var(--ivy);outline-offset:2px}
.quick{background:var(--cloud05);border-radius:18px;padding:14px 16px;display:grid;gap:10px}
.quick .row{display:flex;gap:10px;flex-wrap:wrap}
.quick .row input{flex:1 1 240px;min-width:0}
.tasks{display:grid;gap:8px;margin-top:14px}
.task{border:1px solid var(--line);border-radius:16px;padding:12px 14px;display:grid;gap:10px;grid-template-columns:auto minmax(0,1fr) auto;align-items:start}
.task.done{background:var(--cloud05);border-color:transparent}
.task .ck{width:24px;height:24px;margin:8px 0 0;accent-color:var(--ivy);cursor:pointer}
.task .name{font-size:16px;padding:8px 10px}
.task.done .name{text-decoration:line-through;color:var(--stone8)}
.task .more{grid-column:2/-1;display:grid;gap:8px}
.task .chips .chip{padding:5px 12px;font-size:13px;min-height:32px}
.task .sup{font-size:14.5px;padding:8px 10px}
.rm{all:unset;cursor:pointer;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;color:var(--stone8)}
.rm:hover{background:var(--cloudl);color:var(--ivy)}
.rm:focus-visible{outline:2px solid var(--ivy)}
.rm svg{width:13px;height:13px;stroke:currentColor;stroke-width:2;fill:none;stroke-linecap:round}
.dayact{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}
.empty{font-size:15px;color:var(--stone8);font-style:italic;max-width:none;margin:14px 0 0}
.wk{display:grid;gap:clamp(16px,3vw,28px);grid-template-columns:minmax(0,1fr)}
@media(min-width:860px){.wk{grid-template-columns:220px minmax(0,1fr)}}
.ring{display:grid;place-items:center;text-align:center}
.ring svg{width:170px;height:170px}
.ring small{display:block;font-size:13.5px;color:var(--stone8);margin-top:4px}
.cats{display:grid;gap:10px}
.cr{display:grid;grid-template-columns:90px minmax(0,1fr) 64px;gap:12px;align-items:center;font-size:14.5px}
.cr .bar{height:12px;border-radius:99px;background:var(--cloud05);overflow:hidden;display:flex}
.cr .bar i{display:block;height:100%}
.cr .c{text-align:right;font-variant-numeric:lining-nums tabular-nums;color:var(--stone8);font-size:13.5px}
.notes{margin-top:16px;display:grid;gap:8px}
.notes p{margin:0;max-width:none;font-size:15px;padding:10px 14px;border-radius:12px;background:var(--cloud05)}
.notes p b{font-weight:500}
.lognote{font-size:13.5px;color:var(--stone8);margin:10px 0 0;max-width:none}
`;

  class ShiftWeekTracker extends HTMLElement {
    constructor() { super(); this.root = this.attachShadow({ mode: 'closed' }); this.s = blank(); }
    connectedCallback() { SC.loadFonts(); this.render(); }

    render() {
      const r = this.root, s = this.s;
      r.innerHTML = `<style>${SC.BASE_CSS}${CSS}</style>
<div class="wrap">
  ${SC.head('Weekly task <em>tracker</em>', 'A simple way to organise your week if you have ADHD, or just a lot going on. Add tasks to each day, sort them by category, note who or what could help, and check them off. The week view shows where your time is going and how you’re balancing it.', MARK)}
  <div class="card">
    <p class="label">1 · Plan your days</p>
    <div class="tabs" role="tablist" aria-label="Days of the week" id="tabs"></div>
    <div class="quick">
      <div class="row"><input type="text" id="qtext" maxlength="90" autocomplete="off" enterkeyhint="done" aria-label="New task" placeholder="Add a task and press Enter"><button class="btn" type="button" id="qadd">Add</button></div>
      <div class="chips" role="radiogroup" aria-label="Category for new tasks">${CATS.map(([k, n]) => `<button type="button" class="chip" role="radio" data-qcat="${k}" aria-checked="${s.cat === k}">${n}</button>`).join('')}</div>
    </div>
    <div id="day" role="tabpanel"></div>
  </div>
  <div class="card">
    <p class="label">2 · Your week</p><h3>Where your time is <em>going</em></h3>
    <div id="week"></div>
  </div>
  ${SC.foot('Adapted from the Shift Collab ADHD Weekly Time Management and Task Tracker. Your goals and work in therapy can help you build strategies that fit you.', `<div class="actions">
      <button class="btn" id="pdf" type="button">${SC.ICON.download}Save as PDF</button>
      <button class="btn ghost" id="savef" type="button">Save my week</button>
      <button class="btn ghost" id="openf" type="button">Open a saved week</button>
      <input type="file" id="file" accept=".json,application/json" class="sr" tabindex="-1" aria-hidden="true">
      <button class="btn quiet" id="reset" type="button">Start over</button>
    </div>
    <p class="lognote">Save your week to pick it up again tomorrow, or to bring to your next session. The file stays on your device.</p>
    ${SC.toastEl(SC.PREVIEW)}`)}
</div>`;
      this.bind(); this.drawTabs(); this.drawDay(); this.drawWeek();
    }

    drawTabs() {
      const r = this.root, s = this.s, t = todayIdx();
      r.getElementById('tabs').innerHTML = DAYS.map((d, i) => { const l = s.days[i], dn = l.filter(x => x.done).length; return `<button type="button" class="tab${i === t ? ' today' : ''}" role="tab" id="tab-${i}" data-day="${i}" aria-selected="${s.day === i}" tabindex="${s.day === i ? 0 : -1}"><span aria-hidden="true">${d.slice(0, 3)}</span><span class="sr">${d}${i === t ? ', today' : ''}</span><small aria-hidden="true">${l.length ? `${dn}/${l.length}` : '·'}</small><span class="sr">, ${dn} of ${l.length} done</span></button>`; }).join('');
      r.querySelectorAll('[data-day]').forEach(b => {
        b.addEventListener('click', () => this.go(+b.dataset.day));
        b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); this.go((s.day + d + 7) % 7, true); } });
      });
    }
    go(i, focus) { this.s.day = i; this.drawTabs(); this.drawDay(); if (focus) this.root.getElementById('tab-' + i).focus(); }

    add() {
      const r = this.root, s = this.s, inp = r.getElementById('qtext'), v = inp.value.trim();
      if (!v) { inp.focus(); return; }
      const list = s.days[s.day];
      if (list.length >= MAXT) { this.toast(`That's ${MAXT} tasks for ${DAYS[s.day]}. That's a lot for one day. Try moving some to another.`); return; }
      list.push({ id: id(), name: v.slice(0, 90), cat: s.cat, sup: '', done: false });
      inp.value = ''; this.drawTabs(); this.drawDay(); this.drawWeek(); inp.focus();
    }

    drawDay() {
      const r = this.root, s = this.s, list = s.days[s.day], get = x => list.find(t => t.id === x);
      const el = r.getElementById('day');
      el.setAttribute('aria-labelledby', 'tab-' + s.day);
      const left = list.filter(t => !t.done && t.name.trim()).length;
      el.innerHTML = (list.length ? `<div class="tasks">${list.map(t => `<div class="task${t.done ? ' done' : ''}">
        <input type="checkbox" class="ck" data-done="${t.id}" ${t.done ? 'checked' : ''} aria-label="Done: ${SC.esc(t.name)}">
        <input type="text" class="name" data-name="${t.id}" maxlength="90" autocomplete="off" aria-label="Task" value="${SC.esc(t.name)}">
        <button class="rm" type="button" data-rm="${t.id}" aria-label="Remove ${SC.esc(t.name)}"><svg viewBox="0 0 13 13"><path d="M2 2l9 9M11 2l-9 9"/></svg></button>
        <div class="more">
          <div class="chips" role="radiogroup" aria-label="Category">${CATS.map(([k, n]) => `<button type="button" class="chip" role="radio" data-cat="${t.id}" data-v="${k}" aria-checked="${t.cat === k}">${n}</button>`).join('')}</div>
          <input type="text" class="sup" data-sup="${t.id}" maxlength="120" autocomplete="off" aria-label="Support for this task" placeholder="Who or what would help? What skill could you use?" value="${SC.esc(t.sup)}">
        </div></div>`).join('')}</div>` : `<p class="empty">Nothing planned for ${DAYS[s.day]} yet.</p>`) +
        (s.day < 6 && left ? `<div class="dayact"><button class="btn quiet" type="button" id="carry">Move ${left} unfinished to ${DAYS[s.day + 1]}</button></div>` : '');
      el.querySelectorAll('[data-done]').forEach(c => c.addEventListener('change', () => { const t = get(c.dataset.done); t.done = c.checked; c.closest('.task').classList.toggle('done', t.done); this.drawTabs(); this.drawWeek(); this.refreshCarry(); }));
      el.querySelectorAll('[data-name]').forEach(i => i.addEventListener('input', () => { get(i.dataset.name).name = i.value; this.drawWeek(); }));
      el.querySelectorAll('[data-sup]').forEach(i => i.addEventListener('input', () => { get(i.dataset.sup).sup = i.value; this.drawWeek(); }));
      el.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => {
        const t = get(b.dataset.cat); t.cat = b.dataset.v;
        b.parentElement.querySelectorAll('[data-cat]').forEach(x => x.setAttribute('aria-checked', x.dataset.v === t.cat)); this.drawWeek();
      }));
      el.querySelectorAll('[data-rm]').forEach(b => b.addEventListener('click', () => { s.days[s.day] = list.filter(t => t.id !== b.dataset.rm); this.drawTabs(); this.drawDay(); this.drawWeek(); r.getElementById('qtext').focus(); }));
      const carry = el.querySelector('#carry');
      if (carry) carry.addEventListener('click', () => this.carry());
    }

    refreshCarry() { const s = this.s, left = s.days[s.day].filter(t => !t.done && t.name.trim()).length, b = this.root.getElementById('carry'); if (b) { if (left) b.textContent = `Move ${left} unfinished to ${DAYS[s.day + 1]}`; else b.parentElement.remove(); } else if (left && s.day < 6) this.drawDay(); }

    carry() {
      const s = this.s, from = s.days[s.day], to = s.days[s.day + 1];
      const move = from.filter(t => !t.done && t.name.trim()), room = MAXT - to.length, n = Math.min(move.length, room);
      if (!n) { this.toast(`${DAYS[s.day + 1]} is full.`); return; }
      const moving = move.slice(0, n), ids = new Set(moving.map(t => t.id));
      s.days[s.day] = from.filter(t => !ids.has(t.id)); s.days[s.day + 1] = to.concat(moving);
      this.toast(`Moved ${n} to ${DAYS[s.day + 1]}.${n < move.length ? ' The rest didn’t fit.' : ''}`);
      this.go(s.day + 1); this.drawWeek();
    }

    drawWeek() {
      const s = this.s, all = s.days.flatMap((l, d) => l.filter(t => t.name.trim()).map(t => ({ ...t, d })));
      const el = this.root.getElementById('week');
      if (!all.length) { el.innerHTML = '<p class="empty">Add a few tasks and your week shows up here.</p>'; return; }
      const done = all.filter(t => t.done).length, pct = Math.round(done / all.length * 100);
      const C = 2 * Math.PI * 64, maxCat = Math.max(...CATS.map(([k]) => all.filter(t => t.cat === k).length));
      const busy = s.days.map((l, i) => [i, l.filter(t => t.name.trim()).length]).sort((a, b) => b[1] - a[1])[0];
      const ranked = CATS.map(([k, n]) => [n, all.filter(t => t.cat === k).length]).sort((a, b) => b[1] - a[1]), top = ranked[0], clear = top[1] > ranked[1][1];
      const zero = CATS.filter(([k]) => !all.some(t => t.cat === k)).map(c => c[1].toLowerCase());
      const help = all.filter(t => !t.done && t.sup.trim());
      el.innerHTML = `<div class="wk">
        <div class="ring"><svg viewBox="0 0 160 160" role="img" aria-label="${done} of ${all.length} tasks done"><circle cx="80" cy="80" r="64" fill="none" stroke="#EDEBE6" stroke-width="14"/><circle cx="80" cy="80" r="64" fill="none" stroke="#EEA880" stroke-width="14" stroke-linecap="round" stroke-dasharray="${C * pct / 100} ${C}" transform="rotate(-90 80 80)"/><text x="80" y="88" text-anchor="middle" font-family="'Cormorant Garamond',Georgia,serif" font-size="40" fill="#16434A">${pct}%</text></svg><small>${done} of ${all.length} tasks done</small></div>
        <div><div class="cats">${CATS.map(([k, n]) => { const c = all.filter(t => t.cat === k), cd = c.filter(t => t.done).length; return `<div class="cr"><span>${n}</span><span class="bar" aria-hidden="true"><i style="width:${maxCat ? cd / maxCat * 100 : 0}%;background:${SHADE[k]}"></i><i style="width:${maxCat ? (c.length - cd) / maxCat * 100 : 0}%;background:${SHADE[k]};opacity:.35"></i></span><span class="c">${cd}/${c.length}</span></div>`; }).join('')}</div>
        <div class="notes">
          <p>${clear ? `Most of your tasks are <b>${top[0].toLowerCase()}</b>, and your` : 'Your'} busiest day is <b>${DAYS[busy[0]]}</b> with ${busy[1]} ${busy[1] === 1 ? 'task' : 'tasks'}.</p>
          ${zero.length && all.length >= 5 ? `<p>Nothing planned for <b>${zero.join(', ')}</b> this week. Is that on purpose?</p>` : ''}
          ${help.length ? `<p><b>Where you could use support:</b> ${help.slice(0, 4).map(t => `${SC.esc(t.name)} (${SC.esc(t.sup)})`).join('; ')}${help.length > 4 ? ` and ${help.length - 4} more` : ''}.</p>` : ''}
        </div></div></div>`;
    }

    bind() {
      const r = this.root, s = this.s;
      r.getElementById('qadd').addEventListener('click', () => this.add());
      r.getElementById('qtext').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); this.add(); } });
      r.querySelectorAll('[data-qcat]').forEach(b => b.addEventListener('click', () => { s.cat = b.dataset.qcat; r.querySelectorAll('[data-qcat]').forEach(x => x.setAttribute('aria-checked', x.dataset.qcat === s.cat)); }));
      r.getElementById('pdf').addEventListener('click', () => this.savePDF());
      r.getElementById('savef').addEventListener('click', () => {
        SC.download(`week-tracker-${SC.fileDate()}.json`, new Blob([JSON.stringify({ tool: TOOL, v: 1, saved: new Date().toISOString(), days: s.days.map(l => l.map(({ name, cat, sup, done }) => ({ name, cat, sup, done }))) }, null, 2)], { type: 'application/json' }));
        this.toast(SC.inFrame ? 'Downloads work once this is embedded on shiftcollab.com.' : 'Saved to your downloads.');
      });
      const file = r.getElementById('file');
      r.getElementById('openf').addEventListener('click', () => file.click());
      file.addEventListener('change', async () => {
        const f = file.files && file.files[0]; if (!f) return;
        try {
          const j = JSON.parse(await f.text()); if (j.tool !== TOOL || !Array.isArray(j.days)) throw 0;
          const keys = CATS.map(c => c[0]);
          const days = DAYS.map((_, i) => (Array.isArray(j.days[i]) ? j.days[i] : []).slice(0, MAXT).map(t => ({ id: id(), name: String(t.name || '').slice(0, 90), cat: keys.includes(t.cat) ? t.cat : 'personal', sup: String(t.sup || '').slice(0, 120), done: !!t.done })).filter(t => t.name));
          this.s = Object.assign(blank(), { days }); this.render(); this.toast('Week opened.');
        } catch (e) { this.toast("That file doesn't look like a saved week."); }
        file.value = '';
      });
      r.getElementById('reset').addEventListener('click', e => SC.confirmReset(e.currentTarget, 'Start over', () => { this.s = blank(); this.render(); }));
    }

    toast(m) { const t = this.root.getElementById('toast'); if (t) t.textContent = m; }

    savePDF() {
      if (SC.inFrame) this.toast(SC.PREVIEW);
      const s = this.s, cn = k => CATS.find(c => c[0] === k)[1];
      const rows = s.days.map((l, i) => l.filter(t => t.name.trim()).map((t, j) => `<tr style="vertical-align:top">${j ? '' : `<td rowspan="${l.filter(x => x.name.trim()).length}"><b style="font-weight:500">${DAYS[i]}</b></td>`}<td>${t.done ? '☑' : '☐'} ${SC.esc(t.name)}</td><td>${cn(t.cat)}</td><td>${SC.esc(t.sup) || ''}</td></tr>`).join('')).join('');
      SC.printSheet(SC.sheet('Weekly Task Tracker', `
<style>#sc-print-root .wt td,#sc-print-root .wt th{padding:4px 8px;font-size:9.5pt}</style>
<table class="wt"><thead><tr><th style="width:14%">Day</th><th>Task</th><th style="width:12%">Category</th><th style="width:32%">Support</th></tr></thead><tbody>${rows || '<tr><td colspan="4">&nbsp;</td></tr>'}</tbody></table>`, 'Adapted from the Shift Collab ADHD Weekly Time Management and Task Tracker'));
    }
  }
  customElements.define('shift-week-tracker', ShiftWeekTracker);
})();

})();

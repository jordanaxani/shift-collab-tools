/* daily-energy-tracker: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC) { console.error('Shift tools: kit.js must load before daily-energy-tracker.js'); return; }
  SC.tags['daily-energy-tracker'] = 'shift-energy-tracker';
/* <shift-energy-tracker> Daily Energy Tracker, Tools by Shift Collab */
(() => {
  if (customElements.get('shift-energy-tracker')) return;
  const MARK = '__MARK__';
  const BLOCKS = [['Morning', '7–10am', 'Morn.'], ['Late morning', '10am–12pm', 'Late morn.'], ['Early afternoon', '12–3pm', 'Early aft.'], ['Late afternoon', '3–6pm', 'Late aft.'], ['Evening', '6–9pm', 'Eve.'], ['Night', '9–11pm', 'Night']];
  const N = BLOCKS.length, MAXDAYS = 7;
  const LINE = ['#839794', '#B36E48', '#2F5B63', '#C3CDCB', '#D2AB94', '#6E9299', '#5C6C6A'];
  const REFLECT = [['focus', 'When do I usually feel most focused and alert?'], ['low', 'When do I feel low energy or easily distracted?'], ['affects', 'Do meals, sleep, exercise or time with people affect my energy?'], ['slumps', 'Are there regular slumps during my week?']];
  const PLAN = [['best', 'My best time for focus work is'], ['protect', "I'll protect this time by"], ['dips', 'I notice my energy dips around'], ['during', 'During those times, I can']];
  const TASKS = [['High energy', 'Studying, writing, problem-solving, big decisions.', v => v >= 4], ['Medium energy', 'Group work, chores, errands, organizing.', v => v >= 2.5 && v < 4], ['Low energy', 'Rest, light reading, creative hobbies, self-care.', v => v < 2.5]];
  const blank = () => ({ days: [1, 2, 3].map(newDay), active: 0, reflect: {}, plan: {} });
  function newDay(i) { return { label: `Day ${i}`, when: '', r: Array(N).fill(null), n: Array(N).fill('') }; }
  const blk = i => `${BLOCKS[i][0]} (${BLOCKS[i][1]})`;

  const CSS = `
.daytabs{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 16px}
.daytabs .chip{min-height:40px}
.daytabs .chip .dot{width:8px;height:8px;border-radius:50%;display:inline-block}
.when{display:flex;gap:10px;align-items:center;margin:0 0 14px;flex-wrap:wrap}
.when label{font-weight:500;font-size:14px}
.when input{max-width:260px}
.blocks{display:grid;gap:10px}
.blk{display:grid;grid-template-columns:minmax(0,1fr);gap:8px 16px;background:var(--cloud05);border-radius:14px;padding:12px 14px}
@media(min-width:760px){.blk{grid-template-columns:150px auto minmax(0,1fr);align-items:center}}
.blk b{font-weight:500;display:block}
.blk small{color:var(--stone8);font-size:13px}
.rate{display:flex;gap:6px}
.rate button{all:unset;box-sizing:border-box;cursor:pointer;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;border:1px solid var(--line2);background:#fff;font:500 15px 'Poppins',Arial,sans-serif;color:var(--ivy);transition:background .14s var(--ease)}
.rate button:hover{background:var(--cloudl)}
.rate button[aria-checked=true]{background:var(--ivy);border-color:var(--ivy);color:var(--cloud)}
.rate button:focus-visible{outline:2px solid var(--ivy);outline-offset:2px}
.blk input[type=text]{padding:10px 12px;font-size:15px}
.scale{display:flex;justify-content:space-between;font-size:12.5px;color:var(--stone8);margin:10px 2px 0;max-width:236px}
.chartcard .fig{position:relative;height:270px;margin-top:6px}
.chartcard svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.insights{display:grid;gap:10px;grid-template-columns:minmax(0,1fr);margin-top:16px}
@media(min-width:640px){.insights{grid-template-columns:1fr 1fr}}
.insight .numeral{font-size:24px;white-space:normal;display:block;margin-top:2px}
.empty{color:var(--stone8);font-size:14px}
.grid2{display:grid;gap:14px;grid-template-columns:minmax(0,1fr);margin-top:14px}
@media(min-width:860px){.grid2{grid-template-columns:1fr 1fr}}
.field label{display:block;font-weight:500;font-size:14px;margin:0 0 6px}
.field + .field{margin-top:14px}
.field textarea{min-height:76px}
.tasks{display:grid;gap:10px;margin-top:6px}
.task{display:grid;grid-template-columns:minmax(0,1fr);gap:4px;border-left:3px solid var(--stonel);padding:6px 0 6px 14px}
.task.hi{border-left-color:var(--ivy)}.task.md{border-left-color:var(--stone)}.task.lo{border-left-color:var(--peach)}
.task b{font-weight:500}
.task span{font-size:14px;color:var(--stone8)}
.task em{font-style:normal;font-size:13.5px;color:var(--ivy)}
.remind{margin-top:14px;font-size:15px}
.remind b{font-weight:500}
.lognote{font-size:13.5px;color:var(--stone8);margin-top:10px;max-width:none}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
`;

  class ShiftEnergyTracker extends HTMLElement {
    constructor() { super(); this.root = this.attachShadow({ mode: 'closed' }); this.s = blank(); }
    connectedCallback() { SC.loadFonts(); this.render(); }
    disconnectedCallback() { this.ro && this.ro.disconnect(); }

    stats() {
      const avg = BLOCKS.map((_, i) => { const v = this.s.days.map(d => d.r[i]).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; });
      const rated = avg.filter(v => v != null);
      const started = this.s.days.filter(d => d.r.some(v => v != null)).length;
      if (!rated.length) return { avg, started };
      const hi = Math.max(...rated), lo = Math.min(...rated);
      return { avg, started, hi, lo, peak: avg.map((v, i) => v === hi ? i : -1).filter(i => i >= 0), dip: avg.map((v, i) => v === lo ? i : -1).filter(i => i >= 0), flat: hi === lo };
    }

    render() {
      const r = this.root, s = this.s, d = s.days[s.active];
      r.innerHTML = `<style>${SC.BASE_CSS}${CSS}</style>
<div class="wrap">
  ${SC.head('Daily energy <em>tracker</em>', 'Map your energy across the day for at least three days. Rate each part of the day from 1 (very low) to 5 (very high), then see when you tend to peak and dip, and plan your day around it.', MARK)}
  <div class="card">
    <p class="label">Track your days · 1 = very low, 5 = very high</p>
    <div class="daytabs" role="tablist" aria-label="Days">${s.days.map((x, i) => `<button type="button" class="chip" role="tab" data-day="${i}" aria-selected="${i === s.active}" aria-pressed="${i === s.active}"><span class="dot" style="background:${LINE[i]}"></span>${SC.esc(x.label)}</button>`).join('')}${s.days.length < MAXDAYS ? `<button type="button" class="btn quiet" id="addday" style="min-height:40px">${SC.ICON.plus}Add a day</button>` : ''}</div>
    <div class="when"><label for="when">${SC.esc(d.label)} is</label><input type="text" id="when" maxlength="30" autocomplete="off" placeholder="For example: Monday" value="${SC.esc(d.when)}"></div>
    <div class="blocks">${BLOCKS.map((b, i) => `
      <div class="blk">
        <div><b id="bl${i}">${b[0]}</b><small>${b[1]}</small></div>
        <div class="rate" role="radiogroup" aria-labelledby="bl${i}">${[1, 2, 3, 4, 5].map(v => `<button type="button" role="radio" data-b="${i}" data-v="${v}" aria-checked="${d.r[i] === v}" aria-label="${v} out of 5">${v}</button>`).join('')}</div>
        <input type="text" data-note="${i}" maxlength="120" autocomplete="off" aria-label="What were you doing during ${b[0].toLowerCase()}, and how did you feel?" placeholder="What were you doing? How did you feel?" value="${SC.esc(d.n[i])}">
      </div>`).join('')}
    </div>
  </div>
  <div class="card chartcard" style="margin-top:14px">
    <h3>Your energy <em>map</em></h3>
    <div class="legend" id="legend" style="margin-top:8px"></div>
    <div class="fig"><svg id="chart" role="img" aria-label="Line chart of your energy across the day"></svg></div>
    <div class="insights" id="insights"></div>
  </div>
  <div class="grid2">
    <div class="card">
      <h3>Patterns and <em>insights</em></h3>
      <p class="empty" style="margin:6px 0 14px">After tracking a few days, reflect.</p>
      ${REFLECT.map(([k, q]) => `<div class="field"><label for="rf-${k}">${q}</label><textarea id="rf-${k}" data-rf="${k}" autocomplete="off">${SC.esc(s.reflect[k] || '')}</textarea></div>`).join('')}
    </div>
    <div class="card">
      <h3>Match tasks to your <em>energy</em></h3>
      <div class="tasks" id="tasks"></div>
      <h3 style="margin-top:22px">Your action <em>plan</em></h3>
      <div id="plan" style="margin-top:10px">${PLAN.map(([k, q]) => `<div class="field"><label for="pl-${k}">${q}</label><input type="text" id="pl-${k}" data-pl="${k}" maxlength="140" autocomplete="off" value="${SC.esc(s.plan[k] || '')}"></div>`).join('')}</div>
    </div>
  </div>
  <div class="tint remind"><b>Gentle reminder:</b> energy mapping isn't about being productive all the time. It's about noticing your body's rhythms and giving yourself permission to rest when you need it.</div>
  ${SC.foot('Based on the Daily Energy Tracker worksheet by Shift Collab.', `<div class="actions">
      <button class="btn" id="pdf" type="button">${SC.ICON.download}Save as PDF</button>
      <button class="btn ghost" id="savelog" type="button">Save my log</button>
      <button class="btn ghost" id="openlog" type="button">Open a saved log</button>
      <input type="file" id="file" accept=".json,application/json" class="sr" tabindex="-1" aria-hidden="true">
      <button class="btn quiet" id="reset" type="button">Start over</button>
    </div>
    <p class="lognote">Tracking over a few days? Save your log as a file and open it here tomorrow to keep going. The file stays on your device.</p>
    ${SC.toastEl(SC.PREVIEW)}`)}
</div>`;
      this.bind(); this.update();
    }

    bind() {
      const r = this.root, s = this.s, d = () => s.days[s.active];
      r.querySelectorAll('[data-day]').forEach(b => b.addEventListener('click', () => { s.active = +b.dataset.day; this.render(); r.querySelector(`[data-day="${s.active}"]`)?.focus(); }));
      r.getElementById('addday')?.addEventListener('click', () => { s.days.push(newDay(s.days.length + 1)); s.active = s.days.length - 1; this.render(); r.getElementById('when').focus(); });
      r.getElementById('when').addEventListener('input', e => { d().when = e.target.value; });
      r.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => {
        const i = +b.dataset.b, v = +b.dataset.v; d().r[i] = d().r[i] === v ? null : v;
        b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', d().r[i] === +x.dataset.v));
        this.update();
      }));
      r.querySelectorAll('.rate').forEach(g => g.addEventListener('keydown', e => {
        if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
        e.preventDefault(); const bs = [...g.querySelectorAll('button')], i = bs.indexOf(r.activeElement);
        const n = bs[Math.max(0, Math.min(4, i + (e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : -1)))]; n.focus(); n.click();
      }));
      r.querySelectorAll('[data-note]').forEach(t => t.addEventListener('input', () => { d().n[+t.dataset.note] = t.value; }));
      r.querySelectorAll('[data-rf]').forEach(t => t.addEventListener('input', () => { s.reflect[t.dataset.rf] = t.value; }));
      r.querySelectorAll('[data-pl]').forEach(t => t.addEventListener('input', () => { s.plan[t.dataset.pl] = t.value; }));
      r.getElementById('pdf').addEventListener('click', () => this.savePDF());
      r.getElementById('savelog').addEventListener('click', () => {
        const data = { tool: 'shift-daily-energy-tracker', v: 1, saved: new Date().toISOString(), days: s.days, reflect: s.reflect, plan: s.plan };
        SC.download(`energy-log-${SC.fileDate()}.json`, new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
        this.toast(SC.inFrame ? 'Downloads work once this is embedded on shiftcollab.com.' : 'Log saved to your downloads. Open it here next time to keep going.');
      });
      const file = r.getElementById('file');
      r.getElementById('openlog').addEventListener('click', () => file.click());
      file.addEventListener('change', async () => {
        const f = file.files && file.files[0]; if (!f) return;
        try {
          const j = JSON.parse(await f.text());
          if (j.tool !== 'shift-daily-energy-tracker' || !Array.isArray(j.days)) throw 0;
          const clean = j.days.slice(0, MAXDAYS).map((x, i) => ({ label: String(x.label || `Day ${i + 1}`).slice(0, 20), when: String(x.when || '').slice(0, 30), r: BLOCKS.map((_, k) => { const v = Number(x.r && x.r[k]); return v >= 1 && v <= 5 ? Math.round(v) : null; }), n: BLOCKS.map((_, k) => String((x.n && x.n[k]) || '').slice(0, 120)) }));
          const pick = (o, keys) => Object.fromEntries(keys.map(([k]) => [k, String((o && o[k]) || '').slice(0, 2000)]));
          this.s = { days: clean.length ? clean : blank().days, active: Math.max(0, clean.findIndex(x => x.r.every(v => v == null))), reflect: pick(j.reflect, REFLECT), plan: pick(j.plan, PLAN) };
          if (this.s.active < 0) this.s.active = 0;
          if (this.s.active === 0 && clean.length && clean[0].r.some(v => v != null)) this.s.active = clean.length - 1;
          this.render(); this.toast('Log opened. Pick up where you left off.');
        } catch (e) { this.toast("That file doesn't look like a saved energy log."); }
        file.value = '';
      });
      r.getElementById('reset').addEventListener('click', e => SC.confirmReset(e.currentTarget, 'Start over', () => { this.s = blank(); this.render(); }));
      const fig = r.getElementById('chart');
      this.ro && this.ro.disconnect();
      this.ro = new ResizeObserver(() => this.draw()); this.ro.observe(fig);
    }

    toast(m) { const t = this.root.getElementById('toast'); if (t) t.textContent = m; }

    update() {
      const r = this.root, st = this.stats(), s = this.s;
      const used = s.days.map((d, i) => [d, i]).filter(([d]) => d.r.some(v => v != null));
      r.getElementById('legend').innerHTML = (st.peak ? `<span><i style="background:#16434A;height:4px;border-radius:2px"></i>Average</span>` : '') + used.map(([d, i]) => `<span><i style="background:${LINE[i]};height:3px;border-radius:2px"></i>${SC.esc(d.when.trim() || d.label)}</span>`).join('');
      r.getElementById('insights').innerHTML = !st.peak
        ? `<p class="empty">Rate a few parts of your day and your map will appear here.</p>`
        : st.flat ? `<div class="tint insight"><p class="label">So far</p><span class="numeral">Your energy has been fairly even.</span></div>`
          : `<div class="tint insight"><p class="label">You tend to peak</p><span class="numeral">${st.peak.map(blk).join(', ')}</span></div>
             <div class="tint insight"><p class="label">Your energy tends to dip</p><span class="numeral">${st.dip.map(blk).join(', ')}</span></div>`;
      if (st.started && st.started < 3) r.getElementById('insights').insertAdjacentHTML('beforeend', `<p class="empty" style="grid-column:1/-1">${st.started} of 3 days started. Patterns get clearer after three.</p>`);
      r.getElementById('tasks').innerHTML = TASKS.map(([name, ex, test], k) => {
        const when = st.avg.map((v, i) => v != null && test(v) ? BLOCKS[i][0].toLowerCase() : null).filter(Boolean);
        return `<div class="task ${['hi', 'md', 'lo'][k]}"><b>${name} times</b><span>${ex}</span>${when.length ? `<em>For you: ${when.join(', ')}</em>` : ''}</div>`;
      }).join('');
      const ph = { best: st.peak && !st.flat ? blk(st.peak[0]).toLowerCase() : 'for example, late morning', protect: 'for example, blocking it on my calendar', dips: st.dip && !st.flat ? blk(st.dip[0]).toLowerCase() : 'for example, early afternoon', during: 'stretch, take a walk, or do easier tasks' };
      r.querySelectorAll('[data-pl]').forEach(t => { t.placeholder = ph[t.dataset.pl]; });
      this.draw();
    }

    draw() {
      const svg = this.root.getElementById('chart'); if (!svg) return;
      const W = svg.clientWidth, H = svg.clientHeight; if (!W) return;
      const narrow = W < 520, l = 26, rgt = 10, t = 12, b = 30, pw = W - l - rgt, ph = H - t - b;
      const x = i => l + (pw * i) / (N - 1), y = v => t + ((5 - v) * ph) / 4, st = this.stats();
      let g = '';
      if (st.peak && !st.flat) {
        const band = (i, c, o) => { const w = pw / (N - 1); const x0 = Math.max(l, x(i) - w / 2), x1 = Math.min(l + pw, x(i) + w / 2); return `<rect x="${x0}" y="${t}" width="${x1 - x0}" height="${ph}" fill="${c}" fill-opacity="${o}"/>`; };
        st.peak.forEach(i => { g += band(i, '#16434A', .07); }); st.dip.forEach(i => { g += band(i, '#EEA880', .22); });
      }
      for (let v = 1; v <= 5; v++) g += `<line x1="${l}" x2="${l + pw}" y1="${y(v)}" y2="${y(v)}" stroke="#16434A" stroke-opacity="${v === 1 ? .25 : .1}"/><text x="${l - 10}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#5C6C6A" font-family="Poppins,Arial,sans-serif">${v}</text>`;
      BLOCKS.forEach((bk, i) => { g += `<text x="${x(i)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : i === N - 1 ? 'end' : 'middle'}" font-size="11" fill="#5C6C6A" font-family="Poppins,Arial,sans-serif">${narrow ? bk[2] : bk[0]}</text>`; });
      const path = (vals) => { let p = '', pen = false; vals.forEach((v, i) => { if (v == null) { pen = false; return; } p += `${pen ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`; pen = true; }); return p; };
      this.s.days.forEach((d, i) => { if (!d.r.some(v => v != null)) return; g += `<path d="${path(d.r)}" fill="none" stroke="${LINE[i]}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`; d.r.forEach((v, k) => { if (v != null) g += `<circle cx="${x(k)}" cy="${y(v)}" r="3" fill="${LINE[i]}"/>`; }); });
      if (st.peak) { g += `<path d="${path(st.avg)}" fill="none" stroke="#16434A" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>`; st.avg.forEach((v, k) => { if (v != null) g += `<circle cx="${x(k)}" cy="${y(v)}" r="5" fill="#fff" stroke="#16434A" stroke-width="2.5"/>`; }); }
      svg.innerHTML = g;
      svg.setAttribute('aria-label', st.peak ? `Energy chart. Average by time of day: ${st.avg.map((v, i) => `${BLOCKS[i][0]} ${v == null ? 'not rated' : v.toFixed(1)}`).join(', ')}.` : 'Energy chart, nothing rated yet.');
    }

    savePDF() {
      if (SC.inFrame) this.toast('Saving works once this is embedded on shiftcollab.com. In this preview it is switched off.');
      const s = this.s, st = this.stats(), days = s.days.filter(d => d.r.some(v => v != null) || d.n.some(n => n.trim()));
      const head = `<tr><th>Time of day</th>${days.map(d => `<th class="n">${SC.esc(d.when.trim() || d.label)}</th>`).join('')}<th class="n">Average</th></tr>`;
      const rows = BLOCKS.map((b, i) => `<tr><td>${b[0]} <span style="color:#5C6C6A">${b[1]}</span></td>${days.map(d => `<td class="n">${d.r[i] ?? '·'}</td>`).join('')}<td class="n"><b>${st.avg[i] == null ? '·' : st.avg[i].toFixed(1)}</b></td></tr>`).join('');
      const notes = days.map(d => { const ns = BLOCKS.map((b, i) => d.n[i].trim() ? `<li><b>${b[0]}:</b> ${SC.esc(d.n[i])}</li>` : '').join(''); return ns ? `<p class="lbl">${SC.esc(d.when.trim() || d.label)}</p><div class="box"><ul style="margin:0;padding-left:16px">${ns}</ul></div>` : ''; }).join('');
      const box = (l, v) => `<p class="lbl">${l}</p><div class="box">${SC.nl(v || '') || '&nbsp;'}</div>`;
      SC.printSheet(SC.sheet('Daily Energy Tracker', `
<table><thead>${head}</thead><tbody>${rows}</tbody></table>
${st.peak && !st.flat ? `<p><b>You tend to peak:</b> ${st.peak.map(blk).join(', ')}. <b>Your energy tends to dip:</b> ${st.dip.map(blk).join(', ')}.</p>` : ''}
${notes ? `<h2>What I noticed</h2>${notes}` : ''}
<h2>Patterns and insights</h2>${REFLECT.map(([k, q]) => box(q, s.reflect[k])).join('')}
<h2>Action plan</h2>${PLAN.map(([k, q]) => box(q, s.plan[k])).join('')}
<p style="margin-top:12px"><b>Gentle reminder:</b> energy mapping isn't about being productive all the time. It's about noticing your body's rhythms and giving yourself permission to rest when you need it.</p>`, 'Based on the Daily Energy Tracker worksheet by Shift Collab'));
    }
  }
  customElements.define('shift-energy-tracker', ShiftEnergyTracker);
})();

})();

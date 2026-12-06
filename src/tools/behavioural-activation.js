/* behavioural-activation: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC) { console.error('Shift tools: kit.js must load before behavioural-activation.js'); return; }
  SC.tags['behavioural-activation'] = 'shift-activation';
/* <shift-activation> Behavioural Activation, Tools by Shift Collab */
(() => {
  if (customElements.get('shift-activation')) return;
  const MARK = '__MARK__';
  const TOOL = 'shift-behavioural-activation';
  const MEAS = [['mood', 'Low mood', 'down'], ['pleasure', 'Pleasure', 'up'], ['achieve', 'Achievement', 'up']];
  const MAXL = 6, MAXE = 14;
  const id = () => Math.random().toString(36).slice(2, 8);
  const entry = () => ({ id: id(), what: '', when: '', b: {}, a: {} });
  const blank = () => ({ enjoy: [], resp: [], log: [entry()] });

  const CSS = `
.card + .card{margin-top:14px}
.card h3{margin-bottom:6px}
.sub{color:var(--stone8);font-size:15px;margin:0 0 16px}
.lab{display:block;font-weight:500;font-size:14px;margin:0 0 8px}
.two{display:grid;gap:16px;grid-template-columns:minmax(0,1fr)}
@media(min-width:760px){.two{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
.words{display:flex;flex-wrap:wrap;gap:6px;align-items:center;border:1px solid var(--line2);border-radius:12px;padding:6px;background:#fff;min-height:52px}
.words:focus-within{outline:2px solid var(--ivy);outline-offset:2px}
.words input{all:unset;flex:1 1 140px;min-width:0;font:300 16px/1.5 'Poppins',Arial,sans-serif;color:var(--ivy);padding:6px 8px}
.words input::placeholder{color:var(--stone)}
.w{display:inline-flex;align-items:center;gap:4px;padding:5px 6px 5px 12px;border-radius:999px;background:var(--cloud05);font-size:14.5px;line-height:1.3}
.w button,.rm{all:unset;cursor:pointer;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;color:var(--ivy)}
.w button:hover,.rm:hover{background:rgba(22,67,74,.1)}
.w button:focus-visible,.rm:focus-visible{outline:2px solid var(--ivy)}
.w svg,.rm svg{width:12px;height:12px;stroke:currentColor;stroke-width:2.2;fill:none;stroke-linecap:round}
.hint{font-size:13px;color:var(--stone8);margin:6px 2px 0;max-width:none}
.scale{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13.5px;color:var(--stone8);margin:0 0 16px}
.scale b{font-weight:500;color:var(--ivy)}
.ents{display:grid;gap:12px}
.e{border:1px solid var(--line);border-radius:18px;padding:16px;display:grid;gap:14px}
.e .top{display:grid;gap:10px;grid-template-columns:minmax(0,1fr) auto}
@media(min-width:760px){.e .top{grid-template-columns:minmax(0,1.6fr) minmax(0,1fr) auto}}
.e .top .when{grid-column:1/-1}
.e .top .rm{grid-row:1;grid-column:2}
@media(min-width:760px){.e .top .when,.e .top .rm{grid-column:auto;grid-row:auto}}
.ba{display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}
@media(min-width:760px){.ba{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
.side{background:var(--cloud05);border-radius:14px;padding:12px 14px}
.side.after{background:var(--peachl)}
.side h4{margin:0 0 6px;font:500 12px/1.4 'Poppins',Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--stone8)}
.side.after h4{color:var(--sand)}
.m{display:grid;grid-template-columns:100px minmax(0,1fr) 30px;gap:10px;align-items:center;font-size:14px;min-height:36px}
.m output{text-align:right;font:300 22px/1 'Cormorant Garamond',Georgia,serif;font-variant-numeric:lining-nums}
.m output.none{font:300 12px/1 'Poppins',Arial,sans-serif;color:var(--stone8)}
.delta{display:flex;flex-wrap:wrap;gap:6px;min-height:0}
.delta span{padding:4px 12px;border-radius:999px;background:var(--ivy);color:var(--cloud);font-size:13px}
.delta span.flat{background:var(--cloud05);color:var(--stone8)}
.add{margin-top:14px}
.sumrow{display:grid;gap:10px;grid-template-columns:repeat(3,minmax(0,1fr))}
@media(max-width:560px){.sumrow{grid-template-columns:minmax(0,1fr)}}
.stat{background:var(--cloud05);border-radius:16px;padding:14px 16px}
.stat .numeral{display:block;font:300 40px/1 'Cormorant Garamond',Georgia,serif;font-variant-numeric:lining-nums}
.stat small{font-size:13.5px;color:var(--stone8)}
.best{margin-top:14px}
.best ol{margin:6px 0 0;padding-left:20px;font-size:15px;line-height:1.7}
.empty{font-size:15px;color:var(--stone8);font-style:italic;max-width:none;margin:0}
.lognote{font-size:13.5px;color:var(--stone8);margin:10px 0 0;max-width:none}
@media(max-width:480px){.m{grid-template-columns:86px minmax(0,1fr) 26px;gap:8px;font-size:13.5px}}
`;

  class ShiftActivation extends HTMLElement {
    constructor() { super(); this.root = this.attachShadow({ mode: 'closed' }); this.s = blank(); }
    connectedCallback() { SC.loadFonts(); this.render(); }

    words(k, label, ph) { return `<div><label class="lab" for="in-${k}">${label}</label><div class="words" data-box="${k}"><span id="list-${k}"></span><input type="text" id="in-${k}" data-in="${k}" maxlength="60" autocomplete="off" enterkeyhint="done" placeholder="${ph}"></div><p class="hint" id="hint-${k}"></p></div>`; }

    render() {
      const r = this.root;
      r.innerHTML = `<style>${SC.BASE_CSS}${CSS}</style>
<div class="wrap">
  ${SC.head('Behavioural <em>activation</em>', 'When mood is low, we tend to do less, and doing less tends to lower our mood further. Behavioural activation turns that around: plan small activities you enjoy and small tasks you’ve been putting off, then notice how you feel before and after. Mood often follows action.', MARK)}
  <div class="card">
    <p class="label">1 · Your lists</p><h3>What could you <em>do?</em></h3>
    <p class="sub">Press Enter after each one. Small and specific works best, like “walk to the corner store” rather than “exercise more.”</p>
    <div class="two">
      ${this.words('enjoy', 'Activities you enjoy, or used to', 'e.g. Call my sister')}
      ${this.words('resp', 'Responsibilities you’ve been putting off', 'e.g. Answer two emails')}
    </div>
  </div>
  <div class="card">
    <p class="label">2 · Try one each day</p><h3>Before and <em>after</em></h3>
    <p class="sub">Pick something from your lists. Rate yourself just before you start, then again right after.</p>
    <p class="scale"><span><b>0</b> none</span><span><b>3</b> mild</span><span><b>5</b> moderate</span><span><b>8</b> a lot</span><span><b>10</b> extreme</span></p>
    <datalist id="acts"></datalist>
    <div class="ents" id="ents"></div>
    <button class="btn ghost add" id="add" type="button">+ Log another activity</button>
  </div>
  <div class="card">
    <p class="label">3 · What you’re noticing</p><h3>Does action shift your <em>mood?</em></h3>
    <div id="sum"></div>
  </div>
  ${SC.foot('Based on behavioural activation, a well-researched approach for low mood and depression. Adapted from the Shift Collab Behavioural Activation worksheet.', `<div class="actions">
      <button class="btn" id="pdf" type="button">${SC.ICON.download}Save as PDF</button>
      <button class="btn ghost" id="savef" type="button">Save my log</button>
      <button class="btn ghost" id="openf" type="button">Open a saved log</button>
      <input type="file" id="file" accept=".json,application/json" class="sr" tabindex="-1" aria-hidden="true">
      <button class="btn quiet" id="reset" type="button">Start over</button>
    </div>
    <p class="lognote">Logging over a week or two? Save your log and open it here next time to keep going. The file stays on your device.</p>
    ${SC.toastEl(SC.PREVIEW)}`)}
</div>`;
      this.bindWords(); ['enjoy', 'resp'].forEach(k => this.drawWords(k)); this.drawEnts(); this.summary(); this.bindFoot();
    }

    bindWords() {
      const r = this.root, s = this.s;
      r.querySelectorAll('[data-in]').forEach(inp => {
        const k = inp.dataset.in;
        const add = () => { const v = inp.value.trim(); inp.value = ''; if (!v) return; if (s[k].length >= MAXL) { r.getElementById('hint-' + k).textContent = `That's ${MAXL}. Remove one to add another.`; return; } if (!s[k].some(x => x.toLowerCase() === v.toLowerCase())) s[k].push(v.slice(0, 60)); this.drawWords(k); };
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); add(); } else if (e.key === 'Backspace' && !inp.value && s[k].length) { s[k].pop(); this.drawWords(k); } });
        inp.addEventListener('blur', add);
      });
      r.querySelectorAll('[data-box]').forEach(b => b.addEventListener('click', e => { if (e.target === b) b.querySelector('input').focus(); }));
    }

    drawWords(k) {
      const r = this.root, s = this.s;
      r.getElementById('list-' + k).innerHTML = s[k].map((w, i) => `<span class="w">${SC.esc(w)}<button type="button" data-rmw="${k}" data-i="${i}" aria-label="Remove ${SC.esc(w)}"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8"/></svg></button></span>`).join('');
      r.getElementById('hint-' + k).textContent = '';
      r.getElementById('list-' + k).querySelectorAll('[data-rmw]').forEach(b => b.addEventListener('click', () => { s[k].splice(+b.dataset.i, 1); this.drawWords(k); r.getElementById('in-' + k).focus(); }));
      r.getElementById('acts').innerHTML = [...s.enjoy, ...s.resp].map(w => `<option value="${SC.esc(w)}"></option>`).join('');
    }

    slider(e, side, [k, n]) {
      const v = e[side][k], has = v != null;
      return `<div class="m"><label for="${side}-${k}-${e.id}">${n}</label><input type="range" id="${side}-${k}-${e.id}" min="0" max="10" step="1" value="${has ? v : 0}" data-sl="${e.id}" data-side="${side}" data-k="${k}" style="--p:${has ? v * 10 : 0}%" aria-valuetext="${has ? v + ' out of 10' : 'Not rated'}"><output class="${has ? '' : 'none'}" id="o-${side}-${k}-${e.id}">${has ? v : '·'}</output></div>`;
    }

    deltas(e) {
      return MEAS.filter(([k]) => e.b[k] != null && e.a[k] != null).map(([k, n, good]) => {
        const d = e.a[k] - e.b[k];
        if (!d) return `<span class="flat">${n} no change</span>`;
        return `<span>${n} ${d > 0 ? 'up' : 'down'} ${Math.abs(d)}</span>`;
      }).join('');
    }

    drawEnts() {
      const r = this.root, s = this.s, get = x => s.log.find(e => e.id === x);
      r.getElementById('ents').innerHTML = s.log.map((e, i) => `<div class="e">
        <div class="top">
          <div><label class="lab" for="what-${e.id}">Activity ${i + 1}</label><input type="text" id="what-${e.id}" data-what="${e.id}" list="acts" maxlength="80" autocomplete="off" placeholder="Pick from your lists or type one" value="${SC.esc(e.what)}"></div>
          <div class="when"><label class="lab" for="when-${e.id}">When and where</label><input type="text" id="when-${e.id}" data-when="${e.id}" maxlength="60" autocomplete="off" placeholder="e.g. Tue 10am, the park" value="${SC.esc(e.when)}"></div>
          ${s.log.length > 1 ? `<button class="rm" type="button" data-rm="${e.id}" aria-label="Remove activity ${i + 1}" style="align-self:end;margin-bottom:8px;width:40px;height:40px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8"/></svg></button>` : ''}
        </div>
        <div class="ba">
          <div class="side"><h4>Before</h4>${MEAS.map(m => this.slider(e, 'b', m)).join('')}</div>
          <div class="side after"><h4>After</h4>${MEAS.map(m => this.slider(e, 'a', m)).join('')}</div>
        </div>
        <div class="delta" id="d-${e.id}" aria-live="polite">${this.deltas(e)}</div>
      </div>`).join('');
      r.querySelectorAll('[data-what]').forEach(i => i.addEventListener('input', () => { get(i.dataset.what).what = i.value; this.summary(); }));
      r.querySelectorAll('[data-when]').forEach(i => i.addEventListener('input', () => { get(i.dataset.when).when = i.value; }));
      r.querySelectorAll('[data-sl]').forEach(i => i.addEventListener('input', () => {
        const e = get(i.dataset.sl), v = +i.value; e[i.dataset.side][i.dataset.k] = v;
        i.style.setProperty('--p', v * 10 + '%'); i.setAttribute('aria-valuetext', v + ' out of 10');
        const o = r.getElementById(`o-${i.dataset.side}-${i.dataset.k}-${e.id}`); o.textContent = v; o.className = '';
        r.getElementById('d-' + e.id).innerHTML = this.deltas(e); this.summary();
      }));
      r.querySelectorAll('[data-rm]').forEach(b => b.addEventListener('click', () => { s.log = s.log.filter(e => e.id !== b.dataset.rm); this.drawEnts(); this.summary(); r.getElementById('add').focus(); }));
      r.getElementById('add').hidden = s.log.length >= MAXE;
    }

    done() { return this.s.log.filter(e => MEAS.every(([k]) => e.b[k] != null && e.a[k] != null)); }

    summary() {
      const el = this.root.getElementById('sum'), d = this.done();
      if (!d.length) { el.innerHTML = '<p class="empty">Rate an activity before and after, and the changes show up here.</p>'; return; }
      const avg = k => d.reduce((t, e) => t + (e.a[k] - e.b[k]), 0) / d.length;
      const fmt = (v, good) => { const r = Math.round(v * 10) / 10; return (r > 0 ? '+' : '') + r; };
      const lifted = d.filter(e => e.a.mood < e.b.mood || e.a.pleasure > e.b.pleasure || e.a.achieve > e.b.achieve).length;
      const score = e => (e.b.mood - e.a.mood) + (e.a.pleasure - e.b.pleasure) + (e.a.achieve - e.b.achieve);
      const best = [...d].filter(e => score(e) > 0).sort((a, b) => score(b) - score(a)).slice(0, 3);
      el.innerHTML = `<div class="sumrow">${MEAS.map(([k, n]) => `<div class="stat"><span class="numeral">${fmt(avg(k))}</span><small>Average change in ${n.toLowerCase()}</small></div>`).join('')}</div>
        <p style="margin:14px 0 0;max-width:none;font-size:15px">${lifted} of ${d.length} ${d.length === 1 ? 'activity' : 'activities'} shifted something in a helpful direction. ${avg('mood') < 0 ? 'On average, your low mood eased after doing something.' : 'Some days nothing shifts, and that’s okay. Keep going for a week or two before judging.'}</p>
        ${best.length ? `<div class="best"><span class="lab">What helped most</span><ol>${best.map(e => `<li>${SC.esc(e.what.trim() || 'Unnamed activity')}</li>`).join('')}</ol></div>` : ''}`;
    }

    bindFoot() {
      const r = this.root;
      r.getElementById('add').addEventListener('click', () => { if (this.s.log.length >= MAXE) return; this.s.log.push(entry()); this.drawEnts(); const w = r.querySelectorAll('[data-what]'); w[w.length - 1].focus(); });
      r.getElementById('pdf').addEventListener('click', () => this.savePDF());
      r.getElementById('savef').addEventListener('click', () => {
        const { enjoy, resp, log } = this.s;
        SC.download(`activation-log-${SC.fileDate()}.json`, new Blob([JSON.stringify({ tool: TOOL, v: 1, saved: new Date().toISOString(), enjoy, resp, log }, null, 2)], { type: 'application/json' }));
        this.toast(SC.inFrame ? 'Downloads work once this is embedded on shiftcollab.com.' : 'Saved to your downloads. Open it here next time to keep going.');
      });
      const file = r.getElementById('file');
      r.getElementById('openf').addEventListener('click', () => file.click());
      file.addEventListener('change', async () => {
        const f = file.files && file.files[0]; if (!f) return;
        try {
          const j = JSON.parse(await f.text()); if (j.tool !== TOOL) throw 0;
          const str = (v, n) => String(v || '').slice(0, n), arr = v => Array.isArray(v) ? v : [];
          const nums = o => Object.fromEntries(MEAS.map(([k]) => [k, Number(o && o[k])]).filter(([, v]) => Number.isFinite(v) && v >= 0 && v <= 10).map(([k, v]) => [k, Math.round(v)]));
          const log = arr(j.log).slice(0, MAXE).map(e => ({ id: id(), what: str(e.what, 80), when: str(e.when, 60), b: nums(e.b), a: nums(e.a) }));
          this.s = { enjoy: arr(j.enjoy).slice(0, MAXL).map(x => str(x, 60)).filter(Boolean), resp: arr(j.resp).slice(0, MAXL).map(x => str(x, 60)).filter(Boolean), log: log.length ? log : [entry()] };
          if (this.s.log.length < MAXE && this.done().length === this.s.log.length) this.s.log.push(entry());
          this.render(); this.toast('Log opened. Add today’s activity.');
        } catch (e) { this.toast("That file doesn't look like a saved activation log."); }
        file.value = '';
      });
      r.getElementById('reset').addEventListener('click', e => SC.confirmReset(e.currentTarget, 'Start over', () => { this.s = blank(); this.render(); }));
    }

    toast(m) { const t = this.root.getElementById('toast'); if (t) t.textContent = m; }

    savePDF() {
      if (SC.inFrame) this.toast(SC.PREVIEW);
      const s = this.s, list = s.log.filter(e => e.what.trim() || Object.keys(e.b).length), v = x => x == null ? '·' : x;
      SC.printSheet(SC.sheet('Behavioural Activation', `
<table><thead><tr><th style="width:50%">Activities I enjoy</th><th>Responsibilities to take care of</th></tr></thead><tbody><tr style="vertical-align:top"><td>${s.enjoy.map(SC.esc).join('<br>') || '&nbsp;'}</td><td>${s.resp.map(SC.esc).join('<br>') || '&nbsp;'}</td></tr></tbody></table>
<p class="lbl">Activity log (0 = none, 10 = extreme)</p>
<table><thead><tr><th>Activity</th><th style="width:16%">When and where</th>${MEAS.map(([, n]) => `<th class="n" style="width:14%">${n}<br><span style="font-weight:400">before → after</span></th>`).join('')}</tr></thead><tbody>
${list.length ? list.map(e => `<tr><td>${SC.esc(e.what)}</td><td>${SC.esc(e.when)}</td>${MEAS.map(([k]) => `<td class="n">${v(e.b[k])} → ${v(e.a[k])}</td>`).join('')}</tr>`).join('') : '<tr><td colspan="5">&nbsp;</td></tr>'}
</tbody></table>`, 'Adapted from the Shift Collab Behavioural Activation worksheet'));
    }
  }
  customElements.define('shift-activation', ShiftActivation);
})();

})();

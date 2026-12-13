/* priority-matrix: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC) { console.error('Shift tools: kit.js must load before priority-matrix.js'); return; }
  SC.tags['priority-matrix'] = 'shift-priority-matrix';
/* <shift-priority-matrix> ADHD Priority Matrix, Tools by Shift Collab */
(() => {
  if (customElements.get('shift-priority-matrix')) return;
  const MARK = '__MARK__';
  // Quadrant order is the reading order of the grid: top-left, top-right, bottom-left, bottom-right.
  const Q = [
    { k: 'do', name: 'Do first', sub: 'Urgent and important', tip: 'Do these today or tomorrow. Pick one to start with.', u: true, i: true },
    { k: 'plan', name: 'Schedule', sub: 'Important, not urgent', tip: 'Give each one a time on your calendar.', u: false, i: true },
    { k: 'hand', name: 'Delegate', sub: 'Urgent, not important', tip: 'Who could help? Ask, share or hand it off.', u: true, i: false },
    { k: 'drop', name: 'Eliminate or reduce', sub: 'Not urgent, not important', tip: 'Drop it, shrink it, or let it wait.', u: false, i: false }
  ];
  const qOf = t => Q.find(q => q.u === t.u && q.i === t.i).k;
  const EXAMPLE = [
    ['Submit the project report due Friday', true, true], ['Book a dentist appointment', false, true], ['Plan next month\'s budget', false, true],
    ['Reply to the group chat about Saturday', true, false], ['Return the library books', true, false], ['Reorganize the junk drawer', false, false],
    ['Call back about the car insurance renewal', true, true]
  ];

  const CSS = `
.add{display:flex;gap:8px;flex-wrap:wrap}
.add input{flex:1 1 160px}
.add .btn{flex:none}
.tray{margin-top:16px;display:grid;gap:10px}
.tray:empty{display:none}
.sortcard{position:relative;display:grid;gap:10px 16px;grid-template-columns:minmax(0,1fr);background:#fff;border-radius:16px;padding:14px 16px;box-shadow:var(--sh)}
@media(min-width:720px){.sortcard{grid-template-columns:minmax(0,1fr) auto auto auto;align-items:center}}
.sortcard b{font-weight:500;overflow-wrap:anywhere;padding-right:40px}
@media(max-width:719px){.sortcard .x{position:absolute;top:8px;right:8px}}
@media(min-width:720px){.sortcard b{padding-right:0}}
.ask{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:14px;color:var(--stone8)}
.ask .chip{min-height:36px;padding:6px 14px;font-size:14px}
.x{all:unset;cursor:pointer;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;color:var(--stone8)}
.x:hover{background:var(--cloudl);color:var(--ivy)}
.x:focus-visible{outline:2px solid var(--ivy);outline-offset:2px}
.x svg{width:16px;height:16px;stroke:currentColor;stroke-width:2;fill:none;stroke-linecap:round}
.matrix{display:grid;gap:12px;grid-template-columns:minmax(0,1fr);margin-top:clamp(20px,3vw,28px)}
@media(min-width:760px){.matrix{grid-template-columns:28px minmax(0,1fr) minmax(0,1fr);grid-template-rows:auto auto auto}}
.axis{display:none;font:500 12px/1.3 'Poppins',Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--stone8)}
@media(min-width:760px){.axis{display:flex;align-items:center;justify-content:center}.axis.v{writing-mode:vertical-rl;transform:rotate(180deg)}}
.quad{border-radius:20px;padding:clamp(16px,2.4vw,24px);min-height:220px;display:flex;flex-direction:column;box-shadow:var(--sh);background:#fff}
.quad.do{background:var(--ivy);color:var(--cloud)}
.quad.hand{background:var(--peach3)}
.quad.drop{background:var(--cloudl);box-shadow:none;border:1px solid var(--line)}
.quad .qh{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.quad h3{font-size:clamp(24px,2.6vw,30px)}
.quad.do h3,.quad.do .numeral{color:var(--cloud)}
.quad .label{margin:4px 0 0}
.quad.do .label,.quad.do .tip{color:var(--stonel)}
.quad .tip{font-size:13.5px;color:var(--stone8);margin-top:6px}
.quad ul{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:8px}
.task{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;gap:8px;align-items:center;background:rgba(255,255,255,.7);border-radius:12px;padding:6px 6px 6px 10px}
.quad.do .task{background:rgba(255,255,255,.08)}
.task .t{overflow-wrap:anywhere;font-size:15px}
.task.done .t{text-decoration:line-through;opacity:.55}
.task input[type=checkbox]{width:20px;height:20px;accent-color:var(--ivy);margin:0;cursor:pointer}
.quad.do .task input[type=checkbox]{accent-color:var(--peach)}
@media(max-width:560px){.task{grid-template-columns:auto minmax(0,1fr) auto;grid-template-areas:'c t x' '. s s'}.task input[type=checkbox]{grid-area:c}.task .t{grid-area:t}.task select{grid-area:s;justify-self:start}.task .x{grid-area:x}}
.task select{font:300 13px 'Poppins',Arial,sans-serif;color:inherit;background:transparent;border:1px solid var(--line2);border-radius:999px;padding:6px 8px;max-width:118px;cursor:pointer}
.quad.do .task select{border-color:rgba(231,230,225,.35)}
.quad.do .task select option{color:var(--ivy)}
.quad.do .x{color:var(--stonel)}
.quad.do .x:hover{background:rgba(255,255,255,.1);color:var(--cloud)}
.qempty{font-size:14px;color:var(--stone8);margin-top:14px;font-style:italic}
.quad.do .qempty{color:var(--stonel)}
.startrow{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:12px;font-size:14px;color:var(--stone8)}
`;
  const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
  let uid = 0;

  class ShiftPriorityMatrix extends HTMLElement {
    constructor() { super(); this.root = this.attachShadow({ mode: 'closed' }); this.tasks = []; }
    connectedCallback() { SC.loadFonts(); this.render(); }

    render(focusSel) {
      const r = this.root;
      r.innerHTML = `<style>${SC.BASE_CSS}${CSS}</style>
<div class="wrap">
  ${SC.head('The priority <em>matrix</em>', 'When everything feels urgent, it\'s hard to know where to start. List what\'s on your plate, answer two quick questions for each task, and see what to do first and what can wait.', MARK)}
  <div class="card">
    <label class="label" for="new">Add a task</label>
    <div class="add"><input type="text" id="new" maxlength="90" autocomplete="off" placeholder="For example: Email Sam about Thursday"><button class="btn" id="addbtn" type="button">${SC.ICON.plus}Add</button></div>
    ${this.tasks.length ? '' : `<div class="startrow"><span>Not sure how it works?</span><button class="btn quiet" id="example" type="button" style="min-height:36px;padding:0 4px;text-decoration:underline;text-underline-offset:3px">Try it with an example list</button></div>`}
    <div class="tray" id="tray">${this.trayHTML()}</div>
  </div>
  <div class="matrix">
    <span class="axis" aria-hidden="true"></span><span class="axis" aria-hidden="true">Urgent</span><span class="axis" aria-hidden="true">Not urgent</span>
    <span class="axis v" aria-hidden="true">Important</span>${this.quadHTML(Q[0])}${this.quadHTML(Q[1])}
    <span class="axis v" aria-hidden="true">Not important</span>${this.quadHTML(Q[2])}${this.quadHTML(Q[3])}
  </div>
  ${SC.foot('Based on the Eisenhower urgent and important matrix.', `<div class="actions">
      <button class="btn" id="pdf" type="button">${SC.ICON.download}Save as PDF</button>
      <button class="btn ghost" id="txt" type="button">Download as text</button>
      <button class="btn ghost" id="copy" type="button">Copy</button>
      <button class="btn quiet" id="reset" type="button">Start over</button>
    </div>${SC.toastEl(SC.PREVIEW + ' Copy works here.')}`)}
</div>`;
      this.bind();
      if (focusSel) r.querySelector(focusSel)?.focus();
    }

    trayHTML() {
      return this.tasks.filter(t => t.u === null || t.i === null).map(t => `
        <div class="sortcard" data-id="${t.id}">
          <b>${SC.esc(t.text)}</b>
          <div class="ask" role="group" aria-label="Is it urgent?"><span>Urgent?</span>${this.yn(t, 'u')}</div>
          <div class="ask" role="group" aria-label="Is it important?"><span>Important?</span>${this.yn(t, 'i')}</div>
          <button class="x" type="button" data-del="${t.id}" aria-label="Remove ${SC.esc(t.text)}">${X}</button>
        </div>`).join('');
    }
    yn(t, f) { return [true, false].map(v => `<button type="button" class="chip" data-id="${t.id}" data-f="${f}" data-v="${v}" aria-pressed="${t[f] === v}">${v ? 'Yes' : 'No'}</button>`).join(''); }

    quadHTML(q) {
      const list = this.tasks.filter(t => t.u !== null && t.i !== null && qOf(t) === q.k);
      const open = list.filter(t => !t.done).length;
      return `<section class="quad ${q.k}" aria-label="${q.name}">
        <div class="qh"><div><h3>${q.name}</h3><p class="label">${q.sub}</p></div><span class="numeral" aria-label="${open} open">${open}</span></div>
        <p class="tip">${q.tip}</p>
        ${list.length ? `<ul>${list.map(t => `<li class="task${t.done ? ' done' : ''}">
          <input type="checkbox" data-done="${t.id}" ${t.done ? 'checked' : ''} aria-label="Mark done: ${SC.esc(t.text)}">
          <span class="t">${SC.esc(t.text)}</span>
          <select data-move="${t.id}" aria-label="Move ${SC.esc(t.text)}">${Q.map(o => `<option value="${o.k}" ${o.k === q.k ? 'selected' : ''}>${o.k === q.k ? 'Move…' : o.name}</option>`).join('')}</select>
          <button class="x" type="button" data-del="${t.id}" aria-label="Remove ${SC.esc(t.text)}">${X}</button></li>`).join('')}</ul>` : `<p class="qempty">Nothing here yet.</p>`}
      </section>`;
    }

    add(text, u = null, i = null) { const t = text.trim().replace(/\s+/g, ' '); if (t) this.tasks.push({ id: ++uid, text: t, u, i, done: false }); }
    find(id) { return this.tasks.find(t => t.id === +id); }

    bind() {
      const r = this.root;
      const add = () => { const inp = r.getElementById('new'); if (!inp.value.trim()) return inp.focus(); this.add(inp.value); this.render('#new'); };
      r.getElementById('addbtn').addEventListener('click', add);
      r.getElementById('new').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
      r.getElementById('example')?.addEventListener('click', () => { EXAMPLE.forEach(([t, u, i]) => this.add(t, u, i)); this.add('Pick up a birthday card for Mom'); this.render('#new'); this.toast('Example loaded. Answer the two questions for the last task to see it move.'); });
      r.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => {
        const t = this.find(b.dataset.id); t[b.dataset.f] = b.dataset.v === 'true';
        const placed = t.u !== null && t.i !== null;
        this.render(placed ? '#new' : `[data-id="${t.id}"][data-f="${b.dataset.f === 'u' ? 'i' : 'u'}"][data-v="true"]`);
        if (placed) this.toast(`Added to ${Q.find(q => q.k === qOf(t)).name}.`);
      }));
      r.querySelectorAll('[data-done]').forEach(c => c.addEventListener('change', () => { this.find(c.dataset.done).done = c.checked; this.render(`[data-done="${c.dataset.done}"]`); }));
      r.querySelectorAll('[data-move]').forEach(s => s.addEventListener('change', () => { const t = this.find(s.dataset.move), q = Q.find(o => o.k === s.value); t.u = q.u; t.i = q.i; this.render(`[data-move="${t.id}"]`); this.toast(`Moved to ${q.name}.`); }));
      r.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => { this.tasks = this.tasks.filter(t => t.id !== +b.dataset.del); this.render('#new'); }));
      r.getElementById('pdf').addEventListener('click', () => this.savePDF());
      r.getElementById('txt').addEventListener('click', () => { SC.download(`priority-matrix-${SC.fileDate()}.txt`, new Blob([this.plain()], { type: 'text/plain;charset=utf-8' })); this.toast(SC.inFrame ? 'Downloads work once this is embedded on shiftcollab.com. Try Copy instead.' : 'Saved to your downloads.'); });
      r.getElementById('copy').addEventListener('click', async () => this.toast(await SC.copy(this.plain()) ? 'Copied. Paste it into your notes or calendar.' : 'Your browser blocked copying. Try Save as PDF instead.'));
      r.getElementById('reset').addEventListener('click', e => SC.confirmReset(e.currentTarget, 'Start over', () => { this.tasks = []; this.render('#new'); }));
    }

    toast(m) { const t = this.root.getElementById('toast'); if (t) t.textContent = m; }

    groups() { return Q.map(q => ({ q, list: this.tasks.filter(t => t.u !== null && t.i !== null && qOf(t) === q.k) })); }

    plain() {
      const unsorted = this.tasks.filter(t => t.u === null || t.i === null);
      const lines = [`PRIORITY MATRIX · ${SC.today()}`, 'Tools by Shift Collab', ''];
      this.groups().forEach(({ q, list }) => { lines.push(`${q.name.toUpperCase()} (${q.sub.toLowerCase()})`, ...(list.length ? list.map(t => `${t.done ? '[x]' : '[ ]'} ${t.text}`) : ['(nothing here)']), ''); });
      if (unsorted.length) lines.push('NOT SORTED YET', ...unsorted.map(t => `[ ] ${t.text}`), '');
      lines.push('Made privately on your device. Shift Collab did not receive or store any of this.');
      return lines.join('\n');
    }

    savePDF() {
      if (SC.inFrame) this.toast('Saving works once this is embedded on shiftcollab.com. Try Copy instead.');
      const unsorted = this.tasks.filter(t => t.u === null || t.i === null);
      const li = t => `<li>${t.done ? '☑' : '☐'} ${SC.esc(t.text)}</li>`;
      SC.printSheet(SC.sheet('The Priority Matrix', `
<div class="q4">${this.groups().map(({ q, list }) => `<div class="box"><p class="lbl">${q.name} · ${q.sub}</p><ul style="list-style:none;padding:0">${list.map(li).join('') || '<li style="color:#839794">Nothing here</li>'}</ul></div>`).join('')}</div>
${unsorted.length ? `<p class="lbl" style="margin-top:12px">Not sorted yet</p><div class="box"><ul style="list-style:none;padding:0">${unsorted.map(li).join('')}</ul></div>` : ''}`, ''));
    }
  }
  customElements.define('shift-priority-matrix', ShiftPriorityMatrix);
})();

})();
